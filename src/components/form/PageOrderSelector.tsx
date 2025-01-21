import {BaseFormItemPropsType} from "../../types/commonTypes";
import {InputNumber} from "antd";
import {useEffect} from "react";
import {basePageFloorRequest} from "../../request/pageRequest";

interface Props extends BaseFormItemPropsType{
    type:'floor'|'element'
}

function PageOrderSelector({value,onChange,type}:Props){
    useEffect(()=>{
        if(value){
            return
        }
        if(type==='floor'){
            basePageFloorRequest.getColumnOptions<number>('max(floorOrder)' as any).then(res=>{
                if(res.success){
                    onChange?.((res.data[0]||0)+1)
                }
            })
        }
    },[onChange, type, value])

    return <InputNumber value={value} onChange={onChange}/>
}

export default PageOrderSelector