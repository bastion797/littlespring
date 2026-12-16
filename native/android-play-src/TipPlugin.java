package app.littlespring;

import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.ConsumeParams;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.json.JSONArray;

/**
 * Tip jar for the Google Play build only (copied in by apply-native.js when LS_PLAY=1, so the GitHub APK has no
 * billing code). Tips are one-time "consumable" products set up in Play Console, so the same tip can be given again.
 * Nothing is unlocked by a tip and nothing about it is saved in the app. JS: Capacitor.nativePromise('LSTips', ...).
 *   products({ids:[...]}) -> {ok, items:[{id, title, price}]}   (only products Play really has; none = tip jar hidden)
 *   buy({id})            -> {state: 'done' | 'pending' | 'cancel' | 'error', msg}
 */
@CapacitorPlugin(name = "LSTips")
public class TipPlugin extends Plugin implements PurchasesUpdatedListener {
    private BillingClient bc;
    private final Map<String, ProductDetails> known = new HashMap<>();
    private PluginCall buying;

    private interface Ready { void run(boolean ok); }

    private void connect(Ready r) {
        if (bc == null) {
            bc = BillingClient.newBuilder(getContext()).setListener(this)
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .enableAutoServiceReconnection().build();
        }
        if (bc.isReady()) { r.run(true); return; }
        bc.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(BillingResult res) {
                boolean ok = res.getResponseCode() == BillingClient.BillingResponseCode.OK;
                if (ok) finishOld();
                r.run(ok);
            }
            @Override public void onBillingServiceDisconnected() {}
        });
    }

    /** A tip that was paid while the app was closed (or was pending) gets finished now, so it can be given again. */
    private void finishOld() {
        bc.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(), (res, list) -> {
            if (list != null) for (Purchase p : list) if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) consume(p, null);
        });
    }

    private void consume(Purchase p, PluginCall c) {
        bc.consumeAsync(ConsumeParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(), (res, token) -> {
            if (c == null) return;
            JSObject o = new JSObject();
            o.put("state", "done"); // paid either way; an unfinished tip is finished next time (finishOld)
            o.put("msg", res.getDebugMessage());
            c.resolve(o);
        });
    }

    @PluginMethod
    public void products(PluginCall call) {
        JSONArray ids = call.getArray("ids", new JSArray());
        List<QueryProductDetailsParams.Product> L = new ArrayList<>();
        for (int i = 0; i < ids.length(); i++) {
            String id = ids.optString(i, "");
            if (id.matches("[a-z0-9][a-z0-9._]{0,138}")) L.add(QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(BillingClient.ProductType.INAPP).build());
        }
        JSObject out = new JSObject();
        out.put("ok", false);
        out.put("items", new JSArray());
        if (L.isEmpty()) { call.resolve(out); return; }
        connect(ok -> {
            if (!ok) { call.resolve(out); return; }
            bc.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(L).build(), (res, result) -> {
                JSArray items = new JSArray();
                List<ProductDetails> pd = result == null ? null : result.getProductDetailsList();
                if (pd != null) for (ProductDetails d : pd) {
                    ProductDetails.OneTimePurchaseOfferDetails o = d.getOneTimePurchaseOfferDetails();
                    if (o == null) continue;
                    known.put(d.getProductId(), d);
                    JSObject it = new JSObject();
                    it.put("id", d.getProductId());
                    it.put("title", d.getName());
                    it.put("price", o.getFormattedPrice());
                    it.put("micros", o.getPriceAmountMicros());
                    items.put(it);
                }
                out.put("ok", res.getResponseCode() == BillingClient.BillingResponseCode.OK);
                out.put("items", items);
                call.resolve(out);
            });
        });
    }

    @PluginMethod
    public void buy(PluginCall call) {
        String id = call.getString("id", "");
        ProductDetails d = known.get(id);
        if (d == null || bc == null || getActivity() == null) { JSObject o = new JSObject(); o.put("state", "error"); o.put("msg", "unknown product"); call.resolve(o); return; }
        if (buying != null) { JSObject o = new JSObject(); o.put("state", "cancel"); buying.resolve(o); }
        buying = call;
        List<BillingFlowParams.ProductDetailsParams> L = new ArrayList<>();
        L.add(BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(d).build());
        getActivity().runOnUiThread(() -> {
            BillingResult r = bc.launchBillingFlow(getActivity(), BillingFlowParams.newBuilder().setProductDetailsParamsList(L).build());
            if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) done(r.getResponseCode() == BillingClient.BillingResponseCode.USER_CANCELED ? "cancel" : "error", r.getDebugMessage());
        });
    }

    private void done(String state, String msg) {
        PluginCall c = buying;
        buying = null;
        if (c == null) return;
        JSObject o = new JSObject();
        o.put("state", state);
        o.put("msg", msg == null ? "" : msg);
        c.resolve(o);
    }

    @Override
    public void onPurchasesUpdated(BillingResult res, List<Purchase> list) {
        int code = res.getResponseCode();
        if (code == BillingClient.BillingResponseCode.USER_CANCELED) { done("cancel", ""); return; }
        if (code != BillingClient.BillingResponseCode.OK || list == null || list.isEmpty()) { done("error", res.getDebugMessage()); return; }
        boolean pending = false;
        Purchase paid = null;
        for (Purchase p : list) {
            if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) paid = p;
            else if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) pending = true;
        }
        if (paid != null) {
            PluginCall c = buying;
            buying = null;
            consume(paid, c);
            for (Purchase p : list) if (p != paid && p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) consume(p, null);
        } else done(pending ? "pending" : "error", "");
    }
}
