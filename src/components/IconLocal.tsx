import '../styles/fonts/iconfont.css'
import React, {PropsWithChildren, useMemo} from "react";
import {getClass} from "../utils/domUtils";

IconLocal.defaultProps = {
    className: 'unknown',
    size:20,
}

type IconTypes = 'account'|'user'|'video'|'backlog'|'tree'|'parameter'|'menu-lines'|'add'|'delete'|'dislike'|'setting'|'picture'|'heart'|'file'|'more'|'link'|
    'calender'|'search'|'debug'|'back'|'comment'|'full'|'blog'|'br'|'thumbtack'|'close'|'code-editor'|'view'|'view-off'|'triangle-fill'|'other'|'codes'|'unknown'|
    'bill'|'code'|'expand'|'test'|'runnable'|'menu-dot'|'home'|'refresh'

interface IconProps{
    className: IconTypes|string,
    style?: React.CSSProperties,
    color?:string,
    size?: number,
    title?:string,
    onClick?:React.MouseEventHandler<HTMLElement>,
    rotate?:string,
    disabled?:boolean
}

function IconLocal(props:PropsWithChildren<IconProps>) {
    const className = useMemo(() => {
        const classNames = props.className.split(' ')
        return getClass(['xl-iconfont', `xl-icon-${classNames[0]}`,...classNames.slice(1,classNames.length)])
    }, [props.className])
    const style = useMemo(() => {
        const stl = {display:'inline-block',...props.style}
        if(props.size){
            stl.fontSize = `${props.size}px`
            stl.lineHeight = '1'
            // stl.verticalAlign = 'middle'
        }
        props.rotate && (stl.transform = `rotate(${props.rotate})`)
        props.onClick&&(stl.cursor='pointer')
        if(props.disabled){
            stl.cursor='not-allowed'
        }
        stl.color = props.color
        return stl
    }, [props.style, props.size, props.onClick])
    return <i className={className} onClick={props.disabled?undefined:props.onClick} title={props.title} style={style}>{props.children}</i>
}

export default IconLocal
