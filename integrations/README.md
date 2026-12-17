# Optional store and Android ad modules

The shipped Godot and Canvas games are offline previews. Nothing in this folder is bundled into them. They contain no third-party billing or advertising binaries. Never carry test balances, local order flags or test VIP dates into a paid release.

## Native store

The optional store.gd uses [OpenIAP for Godot](https://github.com/hyodotdev/openiap/tree/main/libraries/godot-iap). Install its wrapper and platform binaries in a separate native target. The wrapper must expose create_purchase_flow and ProductQueryType.ALL. Catalog keys come from mobile/family.json. Map each to the actual store product ID for that platform.

| Catalog key | Store type | Preview price in USD |
| --- | --- | --- |
| no_ads | Non-consumable | 2.99 |
| world_2 through world_5 | Non-consumable, one per world | 1.99 each |
| all_worlds | Non-consumable | 4.99 |
| sunset | Non-consumable | 0.99 |
| coins_500 and coins_1500 | Consumables | 0.99 and 1.99 |
| vip | Monthly subscription, one reviewed base plan | 2.99 |

Before enabling checkout, remove the preview grant path and demo prices. Add the store node and call connect_store with the product map, server verifier and one-use parent approval validator. Display the native price and applicable subscription terms. Hide unavailable products. Call buy only after a fresh gate bound to the product, displayed price, current session and deadline. A second call must reject the same approval. Provide a gated restore button. A returned true means a request was initiated.

The verifier must submit the original purchase to an authenticated service. Verify the signed transaction or purchase token against the store and check the app, environment, SKU, account and purchase state. Grant the verified SKU once in a durable ledger keyed by store and transaction, even on retries. Return status entitled with productId, committed true and a boolean alreadyGranted only after that commit. Reconcile the account before enabling play with the new balance. Handle expiry, refunds and revocation on the service. Do not trust device time or this repository's optional save API for commerce. No billing backend or live credentials are included.

Copy store.gd and store_test.gd to the root of an isolated Godot project with the wrapper installed. Run `godot --headless -s res://store_test.gd` to check denial and verification responses. Test actual products, cancellation, deferred payments, restore, renewal and revocation separately in the store sandboxes.

## Android mediation

The android_ads.gd adapter targets [Poing Godot AdMob 5.1](https://poingstudios.github.io/godot-admob-plugin/5.1/advanced_topics/targeting/). The host supplies reviewed rewarded and break unit IDs. The adapter applies child-directed treatment and a G rating before initialization. Source selection, network accounts, versions, privacy configuration and mediation groups belong in the network dashboards and native build. No source is approved or enabled here.

Keep the adapter excluded unless all sources and their landing pages pass review. The policy callback must deny initialization unless the SDK setup, permissions, audience and every outbound click path are approved. Every external exit must have its own parent gate. A callback after an ad click cannot prevent it. If a source cannot enforce this, keep it off. Do not initialize on iOS or in classroom mode.

Use a fresh parent approval for each request and recheck the placement on still_allowed immediately before showing it. Honor the player's explicit reward choice, no-break entitlements and the four-win schedule. Consume the finished signal once for the current round. Never award on an error or a skipped clip. Network SDK and device testing remain outstanding.

## Other destinations

Leave nextGame and schools empty in mobile/family.json until the owner provides reviewed HTTPS destinations. A configured destination appears only inside family settings and needs its own approval. Classroom mode is an offline practice option. It does not provide account management or sell school licenses.
