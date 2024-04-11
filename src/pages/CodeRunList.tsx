import {baseCodeRunRequest, CodeRunType} from "../request/codeRunRequest";
import EditableTable, {EditableTablePropsType} from "../components/EditableTable";
import useTableRequest from "../components/EditableTable/useTableRequest";
import {Button, Modal} from "antd";
import Global from "../Global";
import useTableConfig from "../hooks/useTableConfig";
import {BaseFormItemPropsType} from "../types/commonTypes";
import {useEffect, useState} from "react";
import {isNull} from "../utils/check";
import IconLocal from "../components/IconLocal";

const handlePreviewCodeRun = (id:string|number)=>{
    window.open(`${Global.baseUrl}/preview/codeRun/${id}`)
}

function CodeRunList({operations, header, ...props}: Partial<EditableTablePropsType<CodeRunType>>) {

    /** table配置 */
    const {config,checkConfigIsValid} = useTableConfig<CodeRunType>({configParaKey:'codeRun_list_page_config'})

    const {onGetData, onAddRecord, onModifyRecord, onDeleteRecord} = useTableRequest<CodeRunType, 'id'>(baseCodeRunRequest)

    const getOperations: EditableTablePropsType<CodeRunType>['operations'] = (nodes, record, index) => {
        const opt = [...nodes,
            <Button onClick={()=>window.open(Global.baseCodeRunEditorUrl+record.id)}>编辑内容</Button>,
            <Button onClick={() => handlePreviewCodeRun(record.id)}>预览</Button>]
        if (operations) {
            return operations(opt, record, index)
        }

        return opt
    }

    if(!config||checkConfigIsValid()){
        return checkConfigIsValid() as any
    }

    return <>
        <EditableTable<CodeRunType>
            onGetData={onGetData}
            onAddRecord={onAddRecord}
            onModifyRecord={onModifyRecord}
            onDeleteRecord={onDeleteRecord}
            defaultAddRecord={{}}
            operations={getOperations}
            {...config}
            {...props}
        />
    </>
}


export default CodeRunList

export const CodeRunSelector = ({value, onChange,onSelect}: BaseFormItemPropsType<number|undefined,CodeRunType>) => {
    const [selected, setSelected] = useState<CodeRunType>()
    useEffect(() => {
        if (!selected && !isNull(value)) {
            baseCodeRunRequest.getById(value).then(res => {
                if (res.success) {
                    setSelected(res.data)
                }
            })
        }
    }, [value, selected]);

    const handleChange = (codeRun?: CodeRunType) => {
        if (codeRun) {
            onChange?.(codeRun.id)
            setSelected(codeRun)
        } else {
            onChange?.(undefined)
            setSelected(undefined)
        }
    }


    const [modalVisible, setModalVisible] = useState(false)

    const selectedNode = selected?<span style={{marginRight: '10px',cursor:'pointer'}} title={'预览'} onClick={()=>handlePreviewCodeRun(selected?.id)}>{selected?.title}</span>:null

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
            <CodeRunList rowSelection={{
                type: 'radio',
                selectedRowKeys: selected ? [selected?.id] : [],
                onChange: (ids, selectedRows) => handleChange(selectedRows[0])
            }}
                      operations={(nodes) => nodes[3]} operationWidth={90}/>
        </Modal>
    </div>
}