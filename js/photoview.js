// 15.13 tap a dish photo (recipe page, "What should I eat?") to see the whole picture, not the cropped banner
function pvOpen(src){pvClose();const o=document.createElement('div');o.id='pview';o.setAttribute('role','dialog');o.setAttribute('aria-label','Photo');
 o.innerHTML=`<img src="${esc(src)}" alt=""><button class="pvx" type="button" aria-label="Close">✕</button>`;o.addEventListener('click',pvClose);document.body.appendChild(o);o.querySelector('.pvx').focus()}
function pvClose(){const o=document.getElementById('pview');if(o){o.remove();return true}return false}
document.addEventListener('click',e=>{const i=e.target.closest&&e.target.closest('img.rxhero,img.pkpic');if(!i||i.closest('#pview'))return;e.preventDefault();e.stopPropagation();pvOpen(i.getAttribute('src'))},true);
