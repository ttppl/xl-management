import {BaseFormItemPropsType, Nullable} from "../../types/commonTypes";
import {Input, Select} from "antd";
import {SelectProps} from "rc-select/lib/Select";
import {isArray} from "../../utils/check";
import {useEffect, useMemo, useState} from "react";
import IconLocal from "../IconLocal";
import {getParsedJsonAsync, getStringifyJson} from "../../utils/common";
import {baseSelectOptionRequest, SelectOptionType} from "../../request/selectOptionRequest";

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

    const [paraOption, setParaOption] = useState<SelectOptionType>()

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
            baseSelectOptionRequest.getByUniqueKey?.(optionPara).then(res => {
                if (res.success) {
                    setParaOption(res.data)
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
        return getParsedJsonAsync(paraOption?.options,[])
    }, [options, paraOption])


    const [searchValue, setSearchValue] = useState('')
    const handleAddItem = () => {
        console.log(enableAdd , optionPara,paraOption?.id)
        if (enableAdd && optionPara&&paraOption?.id) {
            baseSelectOptionRequest.modify({
                id:paraOption?.id,
                options: getStringifyJson([...getParsedJsonAsync(paraOption?.options,[]), {label: searchValue, value: searchValue}])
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
                                      suffix={<IconLocal size={16} title={'新增'} onClick={handleAddItem}
                                                         className={"add"}/>}/>
                               {/*<Divider style={{ margin: '8px 0' }} />*/}
                           </>}
                           {menu}
                       </>
                   )}
                   {...rest}/>
}

export default ColumnBooleanSelector