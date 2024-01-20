import {isArray} from "../../utils/check";
import {EditableTableOptionsType} from "./index";
import {ColumnFilterItem} from "antd/es/table/interface";
import {OptionsType, SelectOptionType} from "../../types/commonTypes";

export const getFilterOptions = (options:OptionsType[]):ColumnFilterItem[]=>{
    return isArray(options)?options.map(item=>{
        if(item.options){
            return {
                text: item.label,
                value: item.value||'',
                children:getFilterOptions(item.options)
            }
        }
        return {
            text:item.label,
            value:item.value||''
        }
    }):[]
}

export const getOptionLabel = (options:OptionsType[],value:string):string=>{
    for (const option of options) {
        if(option.options){
            const label = getOptionLabel(option.options,value)
            if(label!==value){
                return label
            }
        }
        if(option.value===value){
            return option.label
        }
    }
    return value
}

export const getFilterText = (options:ColumnFilterItem[],value:string):string=>{
    for (const option of options) {
        if(option.children){
            const label = getFilterText(option.children,value)
            if(label!==value){
                return label
            }
        }
        if(option.value===value){
            return option.text as string
        }
    }
    return value
}
