import {useMemo} from "react";
import {DatePicker, DatePickerProps} from "antd";
import {BaseFormItemPropsType} from "../../types/commonTypes";
import moment from "moment";

interface Props extends BaseFormItemPropsType<string>{
    showTime?: boolean;
}

function MyDatePicker({value,onChange,showTime,...rest}:Props){

    const model = useMemo(()=>{
        return moment(value)
    },[value])

    const handleChange:DatePickerProps['onChange'] = (value,dateString)=>{
        onChange?.(dateString);
    }

    return <DatePicker showTime={showTime} format={`YYYY-MM-DD${showTime?' HH:mm:ss':''}`} value={model} onChange={handleChange} {...rest}/>

}

export default MyDatePicker
