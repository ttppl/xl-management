import {BaseFormItemPropsType} from "../../types/commonTypes";
import {useMemo} from "react";
import {Select} from "antd";

function MultiSelectInput({value,onChange}:BaseFormItemPropsType<string>){
    const val = useMemo(()=>{
        if(value){
            return value.split(',').filter(n=>n)
        }
        return []
    },[value])
    return <Select mode={"tags"} value={val}
                   onChange={(e)=>onChange?.(e.join(','))}/>
}

export default MultiSelectInput
