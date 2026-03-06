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

/** 加载脚本文件 */
export function loadScriptResource(url: string) {
    return new Promise<'success' | 'fail' | 'timeout'>((resolve)=>{
        const script = document.createElement('script');
        let timeoutId: NodeJS.Timeout;

        const handleSuccess = () => {
            clearTimeout(timeoutId);
            resolve('success');
        };

        const handleFailure = () => {
            clearTimeout(timeoutId);
            resolve('fail');
        };

        script.src = url;
        script.onload = handleSuccess;
        script.onerror = handleFailure;

        document.head.appendChild(script);
        timeoutId = setTimeout(() => {
            resolve('timeout');
            script.parentNode?.removeChild(script);
        }, 15000);
    })

}
/** 加载css样式文件 */
export function loadStyleResource(url: string) {
    return new Promise<'success' | 'fail' | 'timeout'>((resolve)=> {
        const link = document.createElement('link');
        let timeoutId: NodeJS.Timeout;

        const handleSuccess = () => {
            clearTimeout(timeoutId);
            resolve('success');
        };

        const handleFailure = () => {
            clearTimeout(timeoutId);
            resolve('fail');
        };

        link.rel ='stylesheet';
        link.href = url;
        link.onload = handleSuccess;
        link.onerror = handleFailure;

        document.head.appendChild(link);
        timeoutId = setTimeout(() => {
            resolve('timeout');
            link.parentNode?.removeChild(link);
        }, 15000);
    })
}
