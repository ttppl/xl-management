/**
 * encrypt 加密程序
 * @param {String} str 待加密字符串
 * @param {Number} xor 异或值
 * @param {Number} hex 加密后的进制数
 * @return {String} 加密后的字符串
 */
function encrypto( str:string, xor=51847, hex=28 ) {
    if ( typeof str !== 'string' || typeof xor !== 'number' || typeof hex !== 'number') {
        return str
    }

    const resultList:any[] = [];
    hex = hex <= 25 ? hex : hex % 25;

    for ( let i=0; i<str.length; i++ ) {
        // 提取字符串每个字符的ascll码
        let charCode:any = str.charCodeAt(i);
        // 进行异或加密
        charCode = (charCode * 1) ^ xor;
        // 异或加密后的字符转成 hex 位数的字符串
        charCode = charCode.toString(hex);
        resultList.push(charCode);
    }

    const splitStr = String.fromCharCode(hex + 97);
    return resultList.join( splitStr );
}

/**
 * decrypt 解密程序
 * @param {String} str 待加密字符串
 * @param {Number} xor 异或值
 * @param {Number} hex 加密后的进制数
 * @return {String} 加密后的字符串
 */
function decrypto(  str:string, xor=51847, hex=28 ) {
    try {
        if (typeof str !== 'string' || typeof xor !== 'number' || typeof hex !== 'number') {
            return str
        }
        let strCharList = [];
        const resultList = [];
        hex = hex <= 25 ? hex : hex % 25;
        // 解析出分割字符
        const splitStr = String.fromCharCode(hex + 97);
        // 分割出加密字符串的加密后的每个字符
        strCharList = str.split(splitStr);

        for (let i = 0; i < strCharList.length; i++) {
            // 将加密后的每个字符转成加密后的ascll码
            let charCode = parseInt(strCharList[i], hex);
            // 异或解密出原字符的ascll码
            charCode = (charCode * 1) ^ xor;
            const strChar = String.fromCharCode(charCode);
            resultList.push(strChar);
        }
        return resultList.join('');
    }catch (e){
        return str
    }
}

export const LocalStorageKey = {
    /** 编辑器缓存 */
    authToken:'authToken',
    /** 用户信息（保存的密码） */
    userInfo:'userInfo'
}

/** 保存localstorage */
export function setLocalStorage<T=any>(name:string,value:T,encrypt=true){
    if(encrypt) {
        localStorage.setItem(name, encrypto(JSON.stringify(value)))
    }else {
        localStorage.setItem(name, JSON.stringify(value))
    }
}

/** 获取localstorage */
export function getLocalStorage<T=any>(name:string,encrypt=true):null|T{
    const value = localStorage.getItem(name) as string
    if(!value){
        return null
    }
    const obj = encrypt?decrypto(value):value
    try {
        return JSON.parse(obj)
    }catch (e){
        return obj as any
    }
}
/** 删除localstorage */
export async function removeLocalStorage(name:string){
    localStorage.removeItem(name)
}