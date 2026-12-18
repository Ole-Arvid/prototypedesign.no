// Mysteriet på kanalen: hvilke episoder er løst på denne enheten.
(function(){
var EP={1:{salt:'kanal1912:',sol:'cdd8ef047c91f9295463fd1b'},2:{salt:'kanal1953:',sol:'574f1dcdc819abbc6814fe90'},3:{salt:'kanal2026:',sol:'7dd83dc14fc8d7fb8e30207e'}};
function norm(s){return String(s||'').toUpperCase().replace(/[^A-Z0-9ÆØÅ]/g,'')}
async function hash(salt,s){var b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(salt+norm(s)));return Array.from(new Uint8Array(b)).map(function(x){return x.toString(16).padStart(2,'0')}).join('').slice(0,24)}
window.KANAL={
 lost:function(n){try{return localStorage.getItem('kanal-lost-'+n)==='1'}catch(e){return false}},
 marker:function(n){try{localStorage.setItem('kanal-lost-'+n,'1')}catch(e){}},
 apen:function(n){return n<=1||KANAL.lost(n-1)},
 lasOpp:async function(n,kode){var e=EP[n];if(!e)return false;if((await hash(e.salt,kode))===e.sol){KANAL.marker(n);return true}return false}
};
})();
