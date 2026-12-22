package org.alanhalk.test;
import android.app.Activity;
import android.os.Bundle;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.graphics.Color;
import android.net.Uri;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.util.*;

public final class MainActivity extends Activity {
  private static final String HOST = "appassets.androidplatform.net";
  private static final String ENTRY = "https://" + HOST + "/assets/index.html";
  private WebView web;
  private ValueCallback<Uri[]> chooser;
  private String pendingBackup;
  private static final int PICK=301, SAVE=302;
  private boolean local(Uri u) {return "https".equals(u.getScheme()) && HOST.equals(u.getHost()) && u.getPort()==-1 && u.getPath()!=null && u.getPath().startsWith("/assets/");}
  @Override public void onCreate(Bundle b) {
    super.onCreate(b);
    getWindow().setStatusBarColor(Color.rgb(9,21,34));
    getWindow().setNavigationBarColor(Color.rgb(9,21,34));
    web=new WebView(this);
    web.setBackgroundColor(Color.rgb(9,21,34));
    WebSettings s=web.getSettings();
    s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setAllowFileAccess(false); s.setAllowContentAccess(true);
    s.setAllowFileAccessFromFileURLs(false); s.setAllowUniversalAccessFromFileURLs(false);
    s.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW); s.setSupportMultipleWindows(false);
    s.setJavaScriptCanOpenWindowsAutomatically(false);
    web.addJavascriptInterface(new BackupBridge(),"AlanAndroid");
    web.setWebViewClient(new WebViewClient() {
      @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
        Uri u=r.getUrl();
        if (!local(u)) return new WebResourceResponse("text/plain","UTF-8",403,"Forbidden",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));
        String p=u.getPath().substring("/assets/".length());
        if (p.isEmpty()) p="index.html";
        if (!p.matches("[A-Za-z0-9._/-]+") || p.contains("..")) return null;
        try {
          String mime=p.endsWith(".js")?"application/javascript":p.endsWith(".html")?"text/html":p.endsWith(".css")?"text/css":p.endsWith(".json")?"application/json":p.endsWith(".png")?"image/png":p.endsWith(".webp")?"image/webp":"application/octet-stream";
          return new WebResourceResponse(mime,mime.startsWith("image/")?null:"UTF-8",getAssets().open("web/"+p));
        } catch(IOException e) {return new WebResourceResponse("text/plain","UTF-8",404,"Not Found",Collections.emptyMap(),new ByteArrayInputStream(new byte[0]));}
      }
      @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r) {
        Uri u=r.getUrl(); if(local(u))return false;
        if(r.isForMainFrame() && r.hasGesture() && ("https".equals(u.getScheme()) || "http".equals(u.getScheme()))) {
          try {startActivity(new Intent(Intent.ACTION_VIEW,u));}catch(ActivityNotFoundException e){Toast.makeText(MainActivity.this,"Браузер недоступен",Toast.LENGTH_SHORT).show();}
        }
        return true;
      }
    });
    web.setWebChromeClient(new WebChromeClient(){
      @Override public boolean onShowFileChooser(WebView view,ValueCallback<Uri[]> cb,FileChooserParams params){
        if(chooser!=null)chooser.onReceiveValue(null);
        chooser=cb;
        Intent i=new Intent(Intent.ACTION_OPEN_DOCUMENT);i.setType("*/*");i.addCategory(Intent.CATEGORY_OPENABLE);
        try{startActivityForResult(i,PICK);}catch(ActivityNotFoundException e){chooser.onReceiveValue(null);chooser=null;}
        return true;
      }
    });
    setContentView(web);
    if(b==null || web.restoreState(b)==null)web.loadUrl(ENTRY);
  }
  private final class BackupBridge {
    @JavascriptInterface public void saveJson(String filename,String json) {
      if(filename==null || json==null || !filename.matches("alan-halk-[a-zA-Z0-9_-]+\\.json") || json.length()>8000000)return;
      runOnUiThread(new Runnable(){ @Override public void run(){
        if(pendingBackup!=null)return;
        pendingBackup=json;
        Intent i=new Intent(Intent.ACTION_CREATE_DOCUMENT);i.setType("application/json");i.addCategory(Intent.CATEGORY_OPENABLE);i.putExtra(Intent.EXTRA_TITLE,filename);
        try{startActivityForResult(i,SAVE);}catch(ActivityNotFoundException e){pendingBackup=null;Toast.makeText(MainActivity.this,"Не удалось открыть сохранение",Toast.LENGTH_SHORT).show();}
      }});
    }
  }
  @Override protected void onActivityResult(int request,int result,Intent data){
    super.onActivityResult(request,result,data);
    if(request==PICK && chooser!=null){chooser.onReceiveValue(result==RESULT_OK && data!=null && data.getData()!=null?new Uri[]{data.getData()}:null);chooser=null;}
    if(request==SAVE){
      String json=pendingBackup; pendingBackup=null;
      if(result==RESULT_OK && data!=null && data.getData()!=null && json!=null){
        try(OutputStream out=getContentResolver().openOutputStream(data.getData())){if(out==null)throw new IOException();out.write(json.getBytes("UTF-8"));Toast.makeText(this,"Файл сохранён",Toast.LENGTH_SHORT).show();}
        catch(IOException e){Toast.makeText(this,"Не удалось сохранить файл",Toast.LENGTH_LONG).show();}
      }
    }
  }
  @Override protected void onSaveInstanceState(Bundle b){super.onSaveInstanceState(b);web.saveState(b);}
  @Override public void onBackPressed(){if(web.canGoBack())web.goBack();else super.onBackPressed();}
}
