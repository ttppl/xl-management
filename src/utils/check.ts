import React from "react";
import {JsonObjectType} from "../types/commonTypes";

export const isJsonObject = function (obj: unknown): obj is JsonObjectType {
    return Object.prototype.toString.call(obj) === '[object Object]'
}

/** 判断是否为数组 */
export const isArray = function <T=any>(obj: unknown): obj is T[] {
    return Object.prototype.toString.call(obj) === '[object Array]'
}

export const isString = function (obj: unknown): obj is string {
    return Object.prototype.toString.call(obj) === '[object String]'
}

/** 判断是否为react.ref */
export const isMutableRefObject = <T=any>(obj:unknown):obj is React.MutableRefObject<T> =>  {
    return typeof obj === 'object' && obj !== null && 'current' in obj;
};
/** 判断是否为html元素 */
export const isHtmlElement = (obj: unknown): obj is Element =>{
    return typeof obj === 'object' && obj instanceof Element;
}

export const isFunction = function (obj: unknown): obj is Function {
    return ['[object Function]', '[object AsyncFunction]'].includes(Object.prototype.toString.call(obj))
}

export const isBoolean = function (obj: unknown): obj is boolean {
    return Object.prototype.toString.call(obj) === '[object Boolean]'
}

export const isNumber = function (obj: unknown): obj is number {
    return Object.prototype.toString.call(obj) === '[object Number]'
}

export const isNum = function (obj: unknown): obj is number {
    return isNumber(obj) ? true : /^-?\d*\.?\d*$/.test(obj as any)
}

export const isNull = function (obj:unknown): obj is null|undefined {
    return ['[object Null]', '[object Undefined]'].includes(Object.prototype.toString.call(obj))
}

export const isNotNull = function (obj: unknown): obj is NonNullable<typeof obj> {
    return !isNull(obj)
}

export const checkDevice = (): string => {
    const sUserAgent = navigator.userAgent.toLowerCase();
    const bIsIpad = sUserAgent.match(/ipad/i)?.[0] === 'ipad';
    const bIsIphoneOs = sUserAgent.match(/iphone os/i)?.[0] === 'iphone os';
    const bIsMidp = sUserAgent.match(/midp/i)?.[0] === 'midp';
    const bIsUc7 = sUserAgent.match(/rv:1.2.3.4/i)?.[0] === 'rv:1.2.3.4';
    const bIsUc = sUserAgent.match(/ucweb/i)?.[0] === 'ucweb';
    const bIsAndroid = sUserAgent.match(/android/i)?.[0] === 'android';
    const bIsCE = sUserAgent.match(/windows ce/i)?.[0] === 'windows ce';
    const bIsWM = sUserAgent.match(/windows mobile/i)?.[0] === 'windows mobile';
    if (bIsIpad || bIsIphoneOs || bIsMidp || bIsUc7 || bIsUc || bIsAndroid || bIsCE || bIsWM) {
        return 'mobile'
    } else {
        return 'pc'
    }
}

export const isServer = typeof window === 'undefined'

export const isMobile = ()=>(checkDevice() === 'mobile')



