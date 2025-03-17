import {BaseFormItemPropsType} from "../../types/commonTypes";
import {Select, SelectProps} from "antd";
import {useMemo} from "react";
import {isArray, isNil, isString} from "lodash";

function MultipleSelect({value,onChange,options,...props}:SelectProps&BaseFormItemPropsType<string>){
    const model = useMemo(()=>{
        if(isNil(value)||value===''){
           return []
        }
        if(isString(value)) {
            return value?.split(',') || []
        }
        return value
    },[value])

    const handleChange:SelectProps['onChange'] = (value)=>{
        onChange?.(isArray(value)?value.join(','):value)
    }

    return <Select value={model} onChange={handleChange} mode={"multiple"} options={options} {...props}/>
}
export default MultipleSelect
