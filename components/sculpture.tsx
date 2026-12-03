"use client";
import {createElement,useState} from "react";
import Image from "next/image";
import sculptureImage from "@/public/system-sculpture.webp";
export function Sculpture(){
  const [state,setState]=useState<"image"|"loading"|"model"|"error">("image");
  async function open(){setState("loading");try{await import("@google/model-viewer");setState("model")}catch{setState("error")}}
  return <>
    {state==="model"?createElement("model-viewer",{src:"/system-sculpture.glb",poster:"/system-sculpture.webp",alt:"Interactive 3D model of connected information layers and a processing core. Drag to rotate.","camera-controls":true,"touch-action":"pan-y","camera-orbit":"35deg 62deg auto","shadow-intensity":"1",exposure:"1",style:{display:"block",width:"100%",height:"auto",aspectRatio:"1"},onError:()=>setState("error")}):<Image src={sculptureImage} width={1000} height={1000} alt="An original 3D sculpture: layered information cards connected to a central processing core." priority sizes="(max-width: 760px) 92vw, 48vw" className="sculpture"/>}
    <button className="model-button" onClick={state==="model"?()=>setState("image"):open} disabled={state==="loading"}>{state==="model"?"Close 3D view":state==="loading"?"Loading 3D…":"Explore in 3D"}</button>
    {state==="error"?<span className="model-error" role="status">3D is unavailable. The illustration is still here.</span>:null}
  </>;
}
