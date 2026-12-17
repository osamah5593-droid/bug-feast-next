extends Node
## Optional native build only. Requires OpenIAP and an authenticated receipt service.
const Types = preload("res://addons/godot-iap/types.gd")
const Store = preload("res://addons/godot-iap/godot_iap.gd")
const DELAY = {"status":"verification_delayed", "retryAfterMs":30000}
signal result(key: String, status: String)
var iap = Store.new()
var flow
var by_sku := {}
var products := {}
var redeem: Callable
var consume_gate: Callable
var enabled := false
var pending := ""

func connect_store(mapping: Dictionary, verifier: Callable, gate: Callable) -> bool:
 if OS.get_name() not in ["Android","iOS"] or iap.is_inside_tree(): return false
 if not verifier.is_valid() or not gate.is_valid(): return false
 var catalog = JSON.parse_string(FileAccess.get_file_as_string("res://family.json"))
 if not catalog is Dictionary or not mapping.has_all(catalog.products.keys()): return false
 var request = Types.ProductRequest.new()
 var ids: Array[String] = []
 for key in catalog.products:
  var sku = mapping[key]
  if not sku is String or sku.strip_edges().is_empty() or sku in ids: return false
  ids.append(sku)
  by_sku[sku] = key
 request.skus = ids
 request.type = Types.ProductQueryType.ALL
 redeem = verifier
 consume_gate = gate
 add_child(iap)
 flow = iap.create_purchase_flow({
  "is_consumable": func(sku): return by_sku.get(sku,"") in ["coins_500","coins_1500"],
  "confirm_with_backend": _verify,
 })
 flow.purchase_processed.connect(_processed)
 iap.purchase_error.connect(_failed)
 if not await iap.init_connection(): return false
 for item in await iap.fetch_products(request):
  if by_sku.has(item.id) and item.display_price:
   products[by_sku[item.id]] = item
 await flow.recover_purchases()
 enabled = not products.is_empty()
 return enabled

func price(key: String) -> String:
 return products[key].display_price if enabled and products.has(key) else ""

func buy(key: String, approval: String) -> bool:
 if price(key)=="" or pending!="" or not consume_gate.is_valid(): return false
 var item = products[key]
 var props = Types.RequestPurchaseProps.new()
 props.request = Types.RequestPurchasePropsByPlatforms.new()
 props.type = Types.ProductQueryType.SUBS if key=="vip" else Types.ProductQueryType.IN_APP
 if OS.get_name()=="Android":
  props.request.google = Types.RequestPurchaseAndroidProps.new()
  var ids: Array[String] = [item.id]
  props.request.google.skus = ids
  if key=="vip":
   # One reviewed monthly base plan. Do not silently pick among different offers.
   if not item.subscription_offers or item.subscription_offers.size()!=1: return false
   var token = item.subscription_offers[0].offer_token_android
   if not token: return false
   var offer = Types.AndroidSubscriptionOfferInput.new()
   offer.sku = item.id
   offer.offer_token = token
   var offers: Array[Types.AndroidSubscriptionOfferInput] = [offer]
   props.request.google.subscription_offers = offers
 elif OS.get_name()=="iOS":
  props.request.apple = Types.RequestPurchaseIosProps.new()
  props.request.apple.sku = item.id
 else: return false
 if consume_gate.call(approval, key, price(key)) != true: return false
 pending = key
 iap.request_purchase(props)
 return true

func _verify(purchase: Dictionary, consumable: bool):
 var key = by_sku.get(purchase.get("productId",""),"")
 if key=="" or not redeem.is_valid(): return DELAY
 # The service validates with the issuing store, atomically grants once and
 # reconciles the account. Never trust the client to decide the SKU or balance.
 var reply = await redeem.call(purchase, consumable)
 if not reply is Dictionary: return DELAY
 if reply.get("status")=="entitled":
  if reply.get("productId")!=purchase.productId or reply.get("committed")!=true: return DELAY
  if not reply.get("alreadyGranted") is bool: return DELAY
 return reply

func _processed(purchase: Dictionary, outcome):
 var key = by_sku.get(purchase.get("productId",""),"")
 if key==pending: pending=""
 result.emit(key,outcome.status)

func _failed(_error: Dictionary):
 var key = pending
 pending = ""
 result.emit(key,"cancelled_or_failed")

func restore(approval: String):
 if enabled and pending=="" and consume_gate.is_valid() and consume_gate.call(approval,"restore","")==true:
  await flow.recover_purchases()

func _exit_tree():
 if enabled: iap.end_connection()
 enabled=false
