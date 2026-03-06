import React from "react";

/** 非空类型 */
export type Nullable<T> = T|null|undefined

/** 基本json类型 */
export type BaseJsonDataType = string|number|boolean

/** json对象类型 */
export interface JsonObjectType {[key:string|number]:Nullable<BaseJsonDataType|JsonObjectType|JsonArrayType>}

/** json数组类型 */
export type JsonArrayType =  Nullable<BaseJsonDataType|JsonObjectType|JsonArrayType>[]

/** 元素选择器类型 */
export type ElementSelectorType = HTMLElement| React.MutableRefObject<HTMLElement|null>|string

/** class类型 */
export type ClassType = Array<ClassType> | string | object |null|undefined

/** formItem基本Props类型 */
export type BaseFormItem<T=any,P=any> = {
    value?:T,
    onChange?:(v:T)=>void
}

export type FormItemPropsType<T=any,P=any> = BaseFormItem<T,P>&{
    onSelect?:(v?:P)=>void
}

export {DefaultOptionType as SelectOptionType} from "rc-select/lib/Select";

export interface OptionsType{
    label:string
    value?:string
    options?:OptionsType[]
}
