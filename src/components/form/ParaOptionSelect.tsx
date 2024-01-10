import {BaseFormItemPropsType, Nullable, SelectOptionType} from "../../types/commonTypes";
import {Select} from "antd";
import { SelectProps} from "rc-select/lib/Select";
import {isArray} from "../../utils/check";
import {useEffect, useMemo, useState} from "react";
import {getParaValueObj} from "../../request/parameterRequest";

type ColumnBooleanSelectorPropsType = BaseFormItemPropsType<Nullable<string|number>>&SelectProps<any> & {
    optionPara?:string
}

function ColumnBooleanSelector ({value,onChange,mode,optionPara,options,...rest}:ColumnBooleanSelectorPropsType){

    const [paraOption,setParaOption] = useState<SelectOptionType[]>([])

    const formatValue = useMemo(()=>{
        if(mode==='multiple'&&(value||value===0)){
            return value.toString().split(',')
        }
        return value
    },[mode,value])

    const handleChange = (value: string|number) => {
        if(isArray(value)){
            onChange?.(value.join(','))
        }else {
            onChange?.(value)
        }
    }
    useEffect(()=>{
        if(optionPara) {
            getParaValueObj<SelectOptionType[]>(optionPara).then(res=>{
                if(res) {
                    setParaOption(res)
                }
            })
        }
    },[optionPara])

    const realOptions = useMemo(()=>{
        if(options&&options.length>1){
            return options
        }
        return paraOption||[]
    },[options, paraOption])
    return <Select value={formatValue} onChange={handleChange} mode={mode as any} options={realOptions} {...rest}/>
}

export default ColumnBooleanSelector