import {ClassType, ElementSelectorType} from "../types/commonTypes";
import {isHtmlElement, isMutableRefObject, isJsonObject, isString} from "./check";

/** 监听事件 */
export function on(
    element: HTMLElement | Document | Window,
    event: string,
    handler: EventListenerOrEventListenerObject,
    useCapture = false): void {
    element.addEventListener(event, handler, useCapture)
}
/** 移除监听事件 */
export function off(
    element: HTMLElement | Document | Window,
    event: string,
    handler: EventListenerOrEventListenerObject,
    useCapture = false): void {
    element.removeEventListener(event, handler, useCapture)
}



/** 根据ref或id获取元素dom */
export const getElementDom = (selector?:ElementSelectorType)=>{
    if(!selector){
        return
    }
    let dom:HTMLElement|null = null
    if(isMutableRefObject(selector)){
        dom = selector.current
    }else if(isString((selector))){
        dom = document.querySelector(selector)
    }else if(isHtmlElement(selector)) {
        dom = selector
    }
    return dom
}

/** 阻止右键菜单弹出 */
export const preventContextMenu = ()=>{
    document.oncontextmenu = function () {/*屏蔽浏览器默认右键事件*/
        return false;
    };
    /** 阻止弹出后恢复菜单 */
    setTimeout(()=>{
        document.oncontextmenu = function () {/*恢复浏览器默认右键事件*/
            return true;
        };
    })
}

/** 加载js资源 */
export const loadJsResource = (url:string) => {
    return new Promise((resolve, reject) => {
        if (url) {
            console.info(`准备加载js文件：${url}`)
            const script = document.createElement("script");
            script.type = 'text/javascript';
            script.src = url;
            document.getElementsByTagName("head")[0].appendChild(script)
            script.onload = () => {
                console.info(`js文件加载完成：${url}`)
                resolve(true)
            }
        } else {
            reject(new Error('url不能为空'))
        }
    })
}
/** 加载css资源 */
export const loadCssResource = (url:string) => {
    return new Promise((resolve, reject) => {
        if (url) {
            // console.info(`准备加载css文件：${url}`)
            const link = document.createElement("link");
            link.rel = "stylesheet";
            link.type = "text/css";
            link.href = url;
            document.getElementsByTagName("head")[0].appendChild(link)
            link.onload = () => {
                console.info(`css文件加载完成：${url}`)
                resolve(true)
            }
        } else {
            reject(new Error('url不能为空'))
        }
    })
}

/** 获取className */
export const getClass = (className: ClassType, ...rest: Array<ClassType>): string => {
    const classNames: Array<string> = []
    if (rest.length > 0) {
        className = [className, ...rest]
    }
    if (isString(className)) {
        classNames.push(className as string)
    }
    if (Array.isArray(className)) {
        className.forEach(classNameItem => classNames.push(getClass(classNameItem)))
    }
    if (isJsonObject(className)) {
        Object.keys(className).forEach(key => {
            if ((className as any)[key]) {
                classNames.push(key)
            }
        })
    }
    return classNames.join(' ')
}