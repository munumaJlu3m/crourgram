-keepattributes JavascriptInterface,AnnotationDefault,RuntimeVisibleAnnotations
-keepclassmembers class com.crourgram.app.CrourBridge {
    @android.webkit.JavascriptInterface <methods>;
}
-assumenosideeffects class android.util.Log {
    public static int d(...);
    public static int v(...);
}
