import {isArray, isJsonObject, isNumber, isString} from "./check";
import {JsonArrayType, JsonObjectType, Nullable} from "../types/commonTypes";
import ClipboardJS from "clipboard";
import {message} from "antd";

/** 替换数组元素
 * @param source 原数组
 * @param replaceItem 替换项
 * @param key 对比元素是否一致的key
 * */
export const replaceArrayItem = <T>(
    source: T[],
    replaceItem: T | T[],
    key: number | keyof T,
): T[] => {
    return [...source].map((item, index) => {
        if (isNumber(key)) {
            if (key === index) {
                return replaceItem as T;
            }
            return item;
        }
        if (Array.isArray(replaceItem)) {
            const findItem = (replaceItem as T[]).find((rpi) => rpi[key] === item[key]);
            if (findItem) {
                return findItem;
            }
        } else if (item[key] === (replaceItem as T)[key]) {
            return replaceItem;
        }
        return item;
    });
};

/** 删除数组元素
 * @param source 原数组
 * @param deleteItem 删除项
 * @param key 对比元素是否一致的key
 * */
export const deleteArrayItem = <T>(source: T[], deleteItem: T|number, key?: keyof T) => {
    const newArr = [...source];
    if(!isNumber(deleteItem)) {
        const index = newArr.findIndex((item) => {
            if (key) {
                return item[key] === deleteItem[key];
            }
            return item === deleteItem;
        });
        if (index > -1) {
            newArr.splice(index, 1);
        }
    }else {
        newArr.splice(deleteItem, 1);
    }
    return newArr;
};

/** 移动数组元素位置 */
export const moveArrayItem = <T>(
    source: T[],
    fromIndex:number,
    toIndex:number
): T[] => {
    // 判断索引是否越界
    if (fromIndex < 0 || fromIndex >= source.length || toIndex < 0 || toIndex >= source.length) {
        console.error("Invalid index");
        return source;
    }

    const arr = [...source]

    // 移除 fromIndex 处的元素，并保存到变量
    const removedElement = arr.splice(fromIndex, 1)[0];

    // 在 toIndex 处插入被移除的元素
    arr.splice(toIndex, 0, removedElement);

    return arr;
};

/** 异步获取json对象 */
export const getParsedJson = (val:string):Promise<JsonObjectType|JsonArrayType>=>{
    return new Promise((resolve, reject)=>{
        if(val){
            try {
                resolve(JSON.parse(val))
            }catch {
                reject('非标准json格式化失败')
            }
        }
        reject('无法格式化空字符串')
    })
}

/** 同步获取json对象 */
export const getParsedJsonAsync = <T=JsonObjectType|JsonArrayType|null>(val:Nullable<string>,defaultValue?:T):T=>{
    if(val){
        try {
            return JSON.parse(val) as any
        }catch {
            return defaultValue||null as unknown as T
        }
    }
    return defaultValue||null as unknown as T
}

/** 获取json对象字符串 */
export const getStringifyJson = (val:any,format=false)=>{
    if(isString(val)){
        return val
    }
    if(format){
        return JSON.stringify(val,null,2)
    }
    return JSON.stringify(val)
}

/** 通过key查询对象中对应值 */
export const findObjectValueByKey = <T=any>(source:Array<T>|T,key:string,value:any,customFunction?:(pre:any,cur:any)=>boolean):Nullable<T>=>{
    if(isArray(source)) {
        for (const item of source) {
            if(isJsonObject(item)||isArray(item)){
                const val = findObjectValueByKey(item,key,value,customFunction)
                if(val){
                    return val
                }
            }
        }
    }else if(isJsonObject(source)){
        if(customFunction?customFunction(source[key] as any,value):source[key]===value){
            return source
        }else {
            for (const objectKey of Object.keys(source)) {
                if(isJsonObject(source[objectKey])||isArray(source[objectKey])) {
                    const val = findObjectValueByKey(source[objectKey], key, value,customFunction)
                    if (val) {
                        return val as unknown as T
                    }
                }
            }
        }
    }
    return null
}

/** 获取url链接中的参数 */
export function getQueryParameters(url:string=window.location.href):any {
    const params:any = {};
    const query = url.split('?')[1];
    if (query) {
        const keyValuePairs = query.split('&');
        keyValuePairs.forEach(keyValue => {
            const [key, value] = keyValue.split('=');
            params[key] = decodeURIComponent(value);
        });
    }
    return params;
}

/** 判断数组1中是否包含数组2中的所有元素 */
export function checkArrayIncludesAll(array1:any[],array2:any[]){
    return array2.every(element => array1.includes(element));
}

/** 获取数组1中不否包含数组2中的所有元素 */
export function getArray1NotContainingArray2(array1:string[], array2:string[]) {
    return array1.filter(element => !array2.includes(element.endsWith('?')?element.slice(0,-1):element));
}

/** 计算吗字符匹配度 */
function calculateMatch(input:string, str:string) {
    let strLowerCase = str.toLowerCase();
    let matchCount = 0;

    for (const char of input) {
        const index = strLowerCase.indexOf(char);
        if (index !== -1) {
            matchCount++;
            // 避免重复匹配同一个字符
            strLowerCase = strLowerCase.slice(0, index) + strLowerCase.slice(index + 1);
        }
    }
    return matchCount;
}

/** 按照匹配度排序字符 */
export function sortByMatch<T=any>(arr:T[],input:string,key:keyof T) {
    const inputLowerCase = input.toLowerCase();
    const sortedArray = arr.sort((a, b) => {
        const matchA = calculateMatch(inputLowerCase, a[key] as unknown as string);
        const matchB = calculateMatch(inputLowerCase, b[key] as unknown as string);

        // 首先按匹配度降序排序，然后按字符串长度升序排序
        if (matchB !== matchA) {
            return matchB - matchA;
        } else {
            return (a[key] as unknown as string).length - (b[key] as unknown as string).length;
        }
    });

    return sortedArray;
}


/** 格式化query参数 */
export function getQueryString(obj: Record<string, any>={}): string {
    return Object.keys(obj)
        .map(key => obj[key]?(encodeURIComponent(key) + '=' + encodeURIComponent(obj[key])):'')
        .join('&');
}

export const copyToClipboard = (text: string, successMessage?: string, failMessage?: string) => {
    const button = document.createElement('button');
    button.style.display = 'none';
    button.setAttribute('data-clipboard-text', text);
    document.body.appendChild(button);
    const clipboard = new ClipboardJS(button);
    clipboard.on('success', function () {
        message.success(successMessage || '复制成功！');
    });
    clipboard.on('error', function () {
        message.error(failMessage || '复制失败！');
    });
    button.click();
    document.body.removeChild(button);
};