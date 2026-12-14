/* Littlespring: if the one-file app didn't finish starting, reload once with the separate files (see tools/bundle.py). */
(function(){if(window.__lsBundleOK)return;try{if(sessionStorage.getItem('ls_nobundle')==='1')return;sessionStorage.setItem('ls_nobundle','1')}catch(e){return}location.reload()})();
