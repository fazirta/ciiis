export const BACKDROP_KEY = "ciiis-backdrop";
export const BACKDROP_SCRIPT = `try{if(localStorage.getItem("${BACKDROP_KEY}")==="blue")document.documentElement.dataset.backdrop="blue"}catch{}`;
