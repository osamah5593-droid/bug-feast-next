extends SceneTree
const Adapter = preload("res://store.gd")
func _init():
 var a=Adapter.new()
 a.by_sku={"test.sku":"coins_500"}
 var order={"productId":"test.sku","id":"001"}
 assert(a.price("coins_500")=="")
 assert(not a.buy("coins_500",""))
 assert((await a._verify(order,true)).status=="verification_delayed")
 a.redeem=func(_purchase,_consumable): return {"status":"entitled","committed":false}
 assert((await a._verify(order,true)).status=="verification_delayed")
 a.redeem=func(_purchase,_consumable): return {"status":"entitled","committed":true,"alreadyGranted":false,"productId":"test.sku"}
 assert((await a._verify(order,true)).status=="entitled")
 assert((await a._verify({"productId":"other"},true)).status=="verification_delayed")
 a.iap.free()
 a.free()
 print("Verified optional store module guard and confirmation contract")
 quit()
