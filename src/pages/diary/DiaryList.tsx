import EditableTable, {EditableTablePropsType} from "../../components/EditableTable";
import useTableRequest from "../../components/EditableTable/useTableRequest";
import {Button, Modal} from "antd";
import {baseDiaryRequest, DiaryModelType} from "../../request/diaryRequest";
import useTableConfig from "../../hooks/useTableConfig";
import Global from "../../Global";
import {useNavigate} from "react-router-dom";
import {BaseFormItemPropsType} from "../../types/commonTypes";
import {useEffect, useState} from "react";
import {isNull} from "../../utils/check";
import IconLocal from "../../components/IconLocal";

const handlePreviewDiary = (id:string|number)=>{
    window.open(`${Global.baseUrl}/preview/diary/${id}`)
}

function DiaryList({operations, header, ...props}: Partial<EditableTablePropsType<DiaryModelType>>) {

    const navigate = useNavigate()
    const {config, checkConfigIsValid} = useTableConfig<DiaryModelType>({configParaKey: 'diary_list_page_config'})
    const {onGetData, onAddRecord, onModifyRecord, onDeleteRecord} = useTableRequest<DiaryModelType, 'id'>(baseDiaryRequest)


    const getOperations: EditableTablePropsType<DiaryModelType>['operations'] = (nodes, record, index) => {
        const opt = [...nodes.slice(1),
            <Button onClick={() => navigate(`/diary/edit/${record.id}`)}>编辑日记</Button>,
            <Button onClick={() => handlePreviewDiary(record.id)}>预览</Button>]
        if (operations) {
            return operations(opt, record, index)
        }

        return opt
    }

    if (!config || checkConfigIsValid()) {
        return checkConfigIsValid() as any
    }


    return <>
        <EditableTable<DiaryModelType>
            onGetData={onGetData}
            onAddRecord={onAddRecord}
            onModifyRecord={onModifyRecord}
            onDeleteRecord={onDeleteRecord}
            defaultAddRecord={{}}
            operations={getOperations}
            operationWidth={270}
            header={(nodes)=>[<Button onClick={()=>navigate('/diary/edit')}>新增</Button>,...nodes.slice(1)]}
            {...config}
            {...props}
        />
    </>
}


export default DiaryList

export const DiarySelector = ({value, onChange,onSelect}: BaseFormItemPropsType<number|undefined,DiaryModelType>) => {
    const [selected, setSelected] = useState<DiaryModelType>()
    useEffect(() => {
        if (!selected && !isNull(value)) {
            baseDiaryRequest.getById(value).then(res => {
                if (res.success) {
                    setSelected(res.data)
                }
            })
        }
    }, [value, selected]);

    const handleChange = (diary?: DiaryModelType) => {
        if (diary) {
            onChange?.(diary.id)
            // onSelect?.(diary)
            setSelected(diary)
        } else {
            onChange?.(undefined)
            // onSelect?.(undefined)
            setSelected(undefined)
        }
    }


    const [modalVisible, setModalVisible] = useState(false)

    const selectedNode = selected?<span style={{marginRight: '10px',cursor:'pointer'}} title={'预览'} onClick={()=>handlePreviewDiary(selected?.id)}>{selected?.title}</span>:null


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
            <DiaryList rowSelection={{
                type: 'radio',
                selectedRowKeys: selected ? [selected?.id] : [],
                onChange: (ids, selectedRows) => handleChange(selectedRows[0])
            }}
                       operations={(nodes) => nodes[3]} operationWidth={90}/>
        </Modal>
    </div>
}
