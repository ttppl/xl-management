import {BaseFormItemPropsType} from "../../../types/commonTypes";
import {useMemo} from "react";
import {deleteArrayItem, getParsedJsonAsync, getStringifyJson, replaceArrayItem} from "../../../utils/common";
import {Button, Col, Row, Switch} from "antd";
import {ColumnBoolean} from "../../../types/requestTypes";
import IconLocal from "../../IconLocal";
import MentionInput from "../MentionInput";
import {baseCssPropertyRequest, CssPropertyType} from "../../../request/cssPropertyRequest";
import FileUploader from "../FileUploader";
import ColorPicker from "../ColorPicker";
import {SvgIconSelector} from "../SvgIconSelector";
import styles from "./index.module.scss";
import {useRequest} from "ahooks";

interface StyleType {
    name: string,
    value: string,
    img:string
    icon:string
    disabled?: ColumnBoolean
}

interface CssPropertyEditorPropsType extends BaseFormItemPropsType{
    type?:string[]
}

const StyleTypeLabel:Record<string, any> = {
    'common':'通用',
    'common-page':'通用-页面',
    'common-floor':'通用-楼层',
    'common-element':'通用-元素'
}

function CssPropertyEditor({value, onChange,type=[]}: CssPropertyEditorPropsType) {

    const objValue = useMemo<StyleType[]>(() => {
        if (value) {
            return getParsedJsonAsync(value, []) as unknown as StyleType[]
        }
        return []
    }, [value])

    const handleChange = (index: number, type: keyof StyleType, value: string | ColumnBoolean) => {
        const oldValue: StyleType = {...objValue[index]}
        if (oldValue) {
            oldValue[type] = value as any
            onChange?.(getStringifyJson(replaceArrayItem(objValue, oldValue, index)))
        }
    }

    const handleAdd = () => {
        onChange?.(getStringifyJson([...objValue, {}]))
    }

    const handleDelete = (index: number) => {
        onChange?.(getStringifyJson(deleteArrayItem(objValue, index)))
    }

    const {data:cssProperties} = useRequest<CssPropertyType[],[]>(async ()=>{
        const res = await baseCssPropertyRequest.getList({
            type:['common',...type].filter(n=>n),
            page:1,
            pageSize:100
        })
        if(res.success) {
            return res.data
        }
        return []
    },{
        refreshDeps:[type],
        cacheKey:'cssPropertiesList',
        staleTime:5300000
    })



    return <div>
        {objValue.map((item, index) => {
            const options = cssProperties?.map(item=>{
                return {
                    label:`${item.name}-${StyleTypeLabel[item.type]?`(${StyleTypeLabel[item.type]})`:''}${item.description}`,
                    value:item.name
                }
            })
            const labelItem = cssProperties?.find(option=>option.name===item.name)
            const label = labelItem?`${StyleTypeLabel[labelItem.type]?`(${StyleTypeLabel[labelItem.type]})`:''}${labelItem.description}`:null

            return <Row key={index} gutter={[10, 10]} style={{marginBottom: '14px'}} align={"middle"} wrap={false}>
                <Col>
                    <MentionInput value={item.name}
                                  placeholder={'请输入样式名'}
                                  style={{width:'120px'}}
                                  optionLabelProp={'value'}
                                  options={options}
                                  onChange={(e) => handleChange(index, 'name', e)}/>
                    {label && <div className={styles.propertyLabel}>{label}</div>}
                </Col>
                <Col>
                    <MentionInput value={item.value}
                                  placeholder={'请输入样式值'}
                                  style={{width:'120px'}}
                                  optionLabelProp={'value'}
                                  options={getParsedJsonAsync(cssProperties?.find(cp=>cp.name===item.name)?.valueOptions,[])}
                                  onChange={(e) => handleChange(index, 'value', e)}/>
                </Col>
                <Col>
                    <ColorPicker value={item.value}
                                  onChange={(e) => handleChange(index, 'value', e)}/>
                </Col>
                <Col>
                    <FileUploader value={item.img}
                                  // listType={"picture-card"}
                                  maxCount={1}
                                  onChange={(e) => handleChange(index, 'img', e as string)}/>
                </Col>
                <Col>
                    <SvgIconSelector value={item.icon}
                                  onChange={(e) => handleChange(index, 'icon', e as string)}/>
                </Col>
                <Col>
                    <Switch checked={item.disabled === 'Y'}
                            checkedChildren={'禁用'}
                            unCheckedChildren={'可用'}
                            style={{width:'60px'}}
                            onChange={(e) => handleChange(index, 'disabled', e ? 'Y' : 'N')}/>
                </Col>
                <Col>
                    <IconLocal className={"delete"} title={'删除'} size={16} onClick={() => handleDelete(index)}/>
                </Col>
            </Row>
        })}
        <Row>
            <Col>
                <Button onClick={handleAdd}>添加</Button>
            </Col>
        </Row>
    </div>
}

export default CssPropertyEditor
