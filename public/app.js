/* Instalação do NIVORA como app: ícone escolhido, aviso de instalação do navegador e tela sem conexão.
   Roda no <head>, antes de o navegador ler o manifesto. */
(function(){
  var ICONES = ['vidro','vidro-claro','vidro-escuro','claro','escuro','marca','aurora','pordosol'];
  var lido = null; try{ lido = localStorage.getItem('nivora_icone'); }catch(e){}
  var app = window.nivoraApp = {
    icone: ICONES.indexOf(lido) >= 0 ? lido : 'vidro',
    convite: null,
    instalado: matchMedia('(display-mode: standalone)').matches || navigator.standalone === true,
    usarIcone: function(slug){
      if(ICONES.indexOf(slug) < 0) return;
      app.icone = slug;
      document.getElementById('linkManifesto').href = '/icones/' + slug + '.webmanifest';
      document.getElementById('linkIcone').href = '/icones/' + slug + '-iphone.png';
    }
  };
  app.usarIcone(app.icone);
  function avisar(){ dispatchEvent(new Event('nivora-app')); }
  addEventListener('beforeinstallprompt', function(e){ e.preventDefault(); app.convite = e; avisar(); });
  addEventListener('appinstalled', function(){ app.convite = null; app.instalado = true; avisar(); });
  if('serviceWorker' in navigator)
    navigator.serviceWorker.addEventListener('message', function(e){ if(e.data && e.data.ir) location.hash = new URL(e.data.ir).hash; });
  if('serviceWorker' in navigator && location.port !== '5173')
    addEventListener('load', function(){ navigator.serviceWorker.register('/sw.js').catch(function(){}); });
})();
