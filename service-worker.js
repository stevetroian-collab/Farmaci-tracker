// Service worker: rende l'app disponibile offline dopo la prima apertura.
// Nessun dato del paziente passa da qui: cache solo i file dell'app (guscio statico).

var CACHE_NAME = "farmaci-app-shell-v6";
var APP_SHELL = [
      "./",
      "./index.html",
      "./manifest.json",
      "./icons/icon-192.png",
      "./icons/icon-512.png"
    ];

self.addEventListener("install", function(event){
      event.waitUntil(
              caches.open(CACHE_NAME).then(function(cache){
                        return cache.addAll(APP_SHELL);
              }).then(function(){ return self.skipWaiting(); })
            );
});

self.addEventListener("activate", function(event){
      event.waitUntil(
              caches.keys().then(function(keys){
                        return Promise.all(keys.filter(function(k){ return k !== CACHE_NAME; }).map(function(k){ return caches.delete(k); }));
              }).then(function(){ return self.clients.claim(); })
            );
});

self.addEventListener("fetch", function(event){
      if(event.request.method !== "GET") return;
      event.respondWith(
              caches.match(event.request).then(function(cached){
                        if(cached) return cached;
                        return fetch(event.request).then(function(response){
                                    // aggiorna la cache con le risposte valide dello stesso sito
                                                                 if(response && response.status === 200 && response.type === "basic"){
                                                                               var respClone = response.clone();
                                                                               caches.open(CACHE_NAME).then(function(cache){ cache.put(event.request, respClone); });
                                                                 }
                                    return response;
                        }).catch(function(){
                                    // offline e non in cache: se e una navigazione, mostra almeno la home
                                         if(event.request.mode === "navigate"){
                                                       return caches.match("./index.html");
                                         }
                        });
              })
            );
});
