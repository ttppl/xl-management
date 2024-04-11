import EditableTable, {EditableTablePropsType} from "../../components/EditableTable";
import {basePageRequest, PageType} from "../../request/pageRequest";
import useTableRequest from "../../components/EditableTable/useTableRequest";
import PageFloorList from "./PageFloorList";
import useTableConfig from "../../hooks/useTableConfig";
import FormItem from "antd/es/form/FormItem";
import CssPropertyEditor from "../../components/form/CssPropertyEditor/cssPropertyEditor";
import {BaseFormItemPropsType} from "../../types/commonTypes";
import {useEffect, useState} from "react";
import {isNull} from "../../utils/check";
import {Button, Modal} from "antd";
import IconLocal from "../../components/IconLocal";

function PageList({operations, header, ...props}: Partial<EditableTablePropsType<PageType>>) {

    const {config,checkConfigIsValid} = useTableConfig<PageType>({configParaKey:'page_list_page_config'})


    const {onGetData,onAddRecord,onModifyRecord,onDeleteRecord} = useTableRequest<PageType,'id'>(basePageRequest)

    if(!config||checkConfigIsValid()){
        return checkConfigIsValid() as any
    }

    return <EditableTable<PageType>
        onGetData={onGetData}
        onAddRecord={onAddRecord}
        onModifyRecord={onModifyRecord}
        onDeleteRecord={onDeleteRecord}
        defaultAddRecord={{disabled:'N'}}
        expandable={{expandedRowRender:(record)=>{
                return <PageFloorList page={record}/>
            },
            defaultExpandedRowKeys:['0'],
            expandRowByClick:true
        }}
        {...config}
        formNodeConfig={{
            pageStyle: <FormItem shouldUpdate={(prevValues, curValues) => prevValues.pageType !== curValues.pageType}>
                {(form) => {
                    return <FormItem name={'pageStyle'} label={'页面样式'} labelCol={config?.formLabelCol}>
                        <CssPropertyEditor type={['common-page','common-floor','common-element',form.getFieldValue('pageType')]}/>
                    </FormItem>
                }}
            </FormItem>
        }}
        {...props}
    />
}


export default PageList


export const PageSelector = ({value, onChange,onSelect}: BaseFormItemPropsType<number|undefined,PageType>) => {
    const [selected, setSelected] = useState<PageType>()
    useEffect(() => {
        if (!selected && !isNull(value)) {
            basePageRequest.getById(value).then(res => {
                if (res.success) {
                    setSelected(res.data)
                }
            })
        }
    }, [value, selected]);

    const handleChange = (page?: PageType) => {
        if (page) {
            onChange?.(page.id)
            setSelected(page)
        } else {
            onChange?.(undefined)
            setSelected(undefined)
        }
    }


    const [modalVisible, setModalVisible] = useState(false)

    const selectedNode = selected?<span style={{marginRight: '10px',cursor:'pointer'}}>{selected?.pageName}</span>:null

    return <div>
        {selectedNode}
        <Button onClick={() => setModalVisible(true)}>选择</Button>
        <Modal open={modalVisible}
               onCancel={() => setModalVisible(false)}
               onOk={() => {
                   onSelect?.(selected)
                   setModalVisible(false)
               }}
               cancelText={'取消'}
               okText={'确认'}
               style={{
                   top: '5vh'
               }}
               width={'90vw'}
               bodyStyle={{
                   maxHeight: '80vh',
                   overflow: 'auto'
               }}>
            {selected &&
                <div style={{marginBottom: '10px', display: 'flex', alignItems: 'center'}}>
                    <span>当前选中：{selectedNode}</span>
                    <IconLocal className={"close"} title={'清除'} size={16} onClick={() => handleChange()}/>
                </div>}
            <PageList rowSelection={{
                type: 'radio',
                selectedRowKeys: selected ? [selected?.id] : [],
                onChange: (ids, selectedRows) => handleChange(selectedRows[0])
            }}
                      expandable={undefined}
                         operations={(nodes) => nodes[3]} operationWidth={90}/>
        </Modal>
    </div>
}
