import {BaseFormItemPropsType, Nullable, SelectOptionType} from "../../types/commonTypes";
import {Button, Divider, Input, Select, Space} from "antd";
import {SelectProps} from "rc-select/lib/Select";
import {isArray} from "../../utils/check";
import {useEffect, useMemo, useState} from "react";
import {baseParameterRequest, getParaValueObj} from "../../request/parameterRequest";
import Icon from "../Icon";
import {getStringifyJson} from "../../utils/common";

type ColumnBooleanSelectorPropsType = BaseFormItemPropsType<Nullable<string | number>> & SelectProps<any> & {
    optionPara?: string
    enableAdd?: boolean
}

function ColumnBooleanSelector({
                                   value,
                                   onChange,
                                   mode,
                                   optionPara,
                                   enableAdd,
                                   options,
                                   onSelect,
                                   onBlur,
                                   ...rest
                               }: ColumnBooleanSelectorPropsType) {

    const [paraOption, setParaOption] = useState<SelectOptionType[]>([])

    const formatValue = useMemo(() => {
        if ((mode === 'multiple' || mode === 'tags')) {
            return value?.toString().split(',').filter((n: string) => n !== '') || []
        }
        return value
    }, [mode, value])

    const handleChange = (value: string | number) => {
        if (isArray(value)) {
            onChange?.(value.join(','))
        } else {
            onChange?.(value)
        }
    }

    const loadParaOption = () => {
        if (optionPara) {
            getParaValueObj<SelectOptionType[]>(optionPara).then(res => {
                if (res) {
                    setParaOption(res)
                }
            })
        }
    }
    useEffect(() => {
        loadParaOption()
    }, [optionPara])

    const realOptions = useMemo(() => {
        if (options && options.length > 1) {
            return options
        }
        return paraOption || []
    }, [options, paraOption])


    const [searchValue, setSearchValue] = useState('')
    const handleAddItem = () => {
        if (enableAdd && optionPara) {
            baseParameterRequest.modify({
                paraKey: optionPara,
                paraValue: getStringifyJson([...paraOption, {label: searchValue, value: searchValue}])
            }).then(res => {
                if (res.success) {
                    loadParaOption()
                }
            })
        }
    }

    return <Select showSearch searchValue={searchValue} onSearch={setSearchValue}
                   onSelect={(...e) => {
                       setSearchValue('')
                       onSelect?.(...e)
                   }}
                   onBlur={(...e) => {
                       setSearchValue('')
                       onBlur?.(...e)
                   }}
                   value={formatValue} onChange={handleChange} mode={mode as any} options={realOptions}
                   dropdownRender={menu => (
                       <>
                           {enableAdd && searchValue && <>
                               <Input disabled={true} size={"small"} bordered={false} value={searchValue}
                                      suffix={<Icon size={16} title={'新增'} onClick={handleAddItem}
                                                    className={"add"}/>}/>
                               {/*<Divider style={{ margin: '8px 0' }} />*/}
                           </>}
                           {menu}
                       </>
                   )}
                   {...rest}/>
}

export default ColumnBooleanSelector