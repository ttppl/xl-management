import {isArray} from "../../utils/check";
import {EditableTableOptionsType} from "./index";
import {ColumnFilterItem} from "antd/es/table/interface";

interface OptionsType{
    label:string
    value?:string
    children?:OptionsType[]
}

export const getSelectOptions = (options:OptionsType):EditableTableOptionsType[]=>{
    return isArray(options)?options.map(item=>{
        if(item.children){
            return {
                label: item.label,
                options:item.children.map(getSelectOptions)
            }
        }
        return {
            label:item.label||item.text,
            value:item.value
        }
    }):[]
}

export const getFilterOptions = (options:OptionsType):ColumnFilterItem[]=>{
    return isArray(options)?options.map(item=>{
        if(item.children){
            return {
                text: item.label,
                value: item.label,
                children:item.children.map(getSelectOptions)
            }
        }
        return {
            text:item.label||item.text,
            value:item.value
        }
    }):[]
}