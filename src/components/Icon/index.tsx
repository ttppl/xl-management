import {CSSProperties} from "react";
import Global from "../../Global";

interface IconPropsType{
    name:string
    size?:number
    color?:string
    title?:string
    style?:CSSProperties
    className?:string
    onClick?:()=>void
}
function Icon({name,size,color,title,style,className,onClick}:IconPropsType){
    const iconStyle = {
        width:size?`${size}px`:'40px',
        height:size?`${size}px`:'40px',
        cursor:onClick?'pointer':'default',
        ...style
    }
    return <img src={Global.getSvgIconUrl(name,{color})} alt={'图标'} title={title} style={iconStyle} className={className} onClick={onClick}/>
}

export default Icon