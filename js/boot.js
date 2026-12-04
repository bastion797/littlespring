/* Runs before anything paints: hide the loading screen if it's turned off in settings. */
try{if((JSON.parse(localStorage.getItem('wlog_v1')||'{}').settings||{}).showSplash===false)document.documentElement.classList.add('nosplash')}catch(e){}
