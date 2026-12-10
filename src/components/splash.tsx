import { LogoStacked } from "./wordmark";

/**
 * Pantalla de carga con el logo de Mikeall. Se ve al entrar mientras carga la página y se va sola
 * cuando la página está lista (data-splash="done" en <html>, lo pone SPLASH_SCRIPT). Sale una vez por visita.
 */
export function Splash() {
  return (
    <div id="mg-splash" aria-hidden>
      <div className="mg-splash-inner">
        <LogoStacked className="h-28 text-ink sm:h-32" />
        <span className="mg-splash-bar" />
      </div>
    </div>
  );
}

/** Oculta la pantalla de carga cuando la página terminó de cargar (con un mínimo para que no parpadee). */
export const SPLASH_SCRIPT = `try{var d=document.documentElement;if(sessionStorage.getItem("mg_splash")){d.dataset.splash="done";}else{var t0=Date.now(),done=function(){if(d.dataset.splash)return;d.dataset.splash="done";try{sessionStorage.setItem("mg_splash","1")}catch(e){}};window.addEventListener("load",function(){setTimeout(done,Math.max(0,700-(Date.now()-t0)))});setTimeout(done,3000);}}catch(e){document.documentElement.dataset.splash="done";}`;
