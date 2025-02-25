import {LazyExoticComponent, PropsWithChildren, Suspense, useEffect, useMemo, useState} from "react";
import {DatePicker, Input, InputNumber, Select, Switch} from "antd";
import {isArray, isFunction, isString} from "../../utils/check";
import TextArea from "antd/es/input/TextArea";
import FileUploader from "../form/FileUploader";
import CssPropertyEditor from "../form/CssPropertyEditor/cssPropertyEditor";
import MultiSelectInput from "../form/MultiSelectInput";
import colorPicker from "../form/ColorPicker";
import {SvgIconSelector} from "../form/SvgIconSelector";
import FormItemJsonEditorMini from "../JsonEditorMini/FormItemJsonEditorMini";
import {baseSelectOptionRequest} from "../../request/selectOptionRequest";
import {getParsedJsonAsync} from "../../utils/common";
import mentionInput from "../form/MentionInput";
import formItemCodeEditor from "../codeEditor/FormItemCodeEditor";
import MultipleSelect from "../form/MultipleSelect";
import StringArray from "../form/StringArray";

/** 动态输入框组件类型 */
export type DynamicInputType =
    'input'
    | 'textarea'
    | 'select'
    | 'multipleSelect'
    | 'inputNumber'
    | 'switch'
    | 'date'
    | 'multiSelectInput'
    | 'jsonEditor'
    | 'file'
    | 'icon'
    | 'styleEditor'
    | 'colorPicker'
    | 'mentionInput'
    | 'codeEditor'
    | 'stringArray'

interface DynamicInputElementPropsType {
    type: DynamicInputType,
    inputProps?: Record<string, any>
    value?: any
    onChange?: any
}

// 注：懒加载会导致丢失样式
const InputPathMapper: Record<DynamicInputType, LazyExoticComponent<any> | any> = {
    input: Input,
    select: Select,
    multipleSelect:MultipleSelect,
    textarea: TextArea,
    inputNumber: InputNumber,
    switch: Switch,
    date: DatePicker,
    multiSelectInput: MultiSelectInput,
    jsonEditor: FormItemJsonEditorMini,
    file: FileUploader,
    icon:SvgIconSelector,
    styleEditor: CssPropertyEditor,
    colorPicker:colorPicker,
    mentionInput:mentionInput,
    codeEditor:formItemCodeEditor,
    stringArray:StringArray
}

function DynamicInputElement({
                                 value,
                                 onChange,
                                 type,
                                 inputProps = {}
                             }: PropsWithChildren<DynamicInputElementPropsType>) {
    const Component = InputPathMapper[type]
    /** 处理options */
    const [options, setOptions] = useState<any[]>([])
    useEffect(() => {
        if (isString(inputProps.options&&options.length<1)) {
            baseSelectOptionRequest.getByUniqueKey(inputProps.options).then(res => {
                if(res.success) {
                    setOptions(getParsedJsonAsync(res.data.options,[]))
                }
            })
        } else if (isArray(inputProps.options)) {
            setOptions(inputProps.options)
        } else if (isFunction(inputProps.options)) {
            inputProps.options().then((res: any) => {
                setOptions(isArray(res) ? res : [])
            })
        }
    }, [inputProps.options])

    const realValue = useMemo(() => {
        if (type === 'switch') {
            return {checked: value === 'Y'}
        }
        return {value}
    }, [type, value])

    const handleChange = (val: any) => {
        if (type === "switch") {
            return onChange?.(val ? 'Y' : 'N')
        }
        if(type ==='colorPicker'){
            return onChange?.(val||'')
        }
        onChange?.(val)
    }
    if (Component) {
        return <Suspense fallback={<div>Loading...</div>}>
            <Component {...inputProps} options={options} {...realValue} onChange={handleChange}/>
        </Suspense>
    }
    return <Input/>
}

export default DynamicInputElement
