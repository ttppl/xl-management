import useTableConfig from "../hooks/useTableConfig";
import {baseSvgIconRequest, SvgIconType} from "../request/svgIconRequest";
import useTableRequest from "../components/EditableTable/useTableRequest";
import EditableTable, {EditableTablePropsType} from "../components/EditableTable";
import {Button, Modal, Row, Upload} from "antd";
import {
    getFileStringByUploaderFileItem,
    getUploaderFileItemByIconString,
    showSvgIconPreviewModal
} from "../utils/antdUtil";
import React, {ReactNode, useMemo, useState} from "react";
import Global from "../Global";
import {cloneDeep} from "lodash";
import {BaseFormItemPropsType} from "../types/commonTypes";
import Icon from "../components/Icon";
import {UploadFile, UploadProps} from "antd/lib/upload/interface";

function SvgIconList({operations, header, ...props}: Partial<EditableTablePropsType<SvgIconType>>) {

    const {config, checkConfigIsValid} = useTableConfig<SvgIconType>({configParaKey: 'svgIcon_list_page_config'})
    const {onGetData, onAddRecord, onModifyRecord, onDeleteRecord} = useTableRequest<SvgIconType, 'id'>({
        ...baseSvgIconRequest,
        getList: (params) => {
            return baseSvgIconRequest.getList({...params, orderBy: 'addTime desc'})
        }
    })

    const getOperations: EditableTablePropsType<SvgIconType>['operations'] = (nodes, record, index) => {
        const opt = [...nodes,
            <Button onClick={() => showSvgIconPreviewModal(record.name)}>预览</Button>]
        if (operations) {
            return operations(opt, record, index)
        }

        return opt
    }


    const previewColumns = useMemo(() => {
        const cols = cloneDeep(config?.columns || [])
        cols.splice(1, 0, {
            key: 'preview',
            title: '图标',
            dataIndex: 'name',
            width: '4rem',
            render: (txt) => {
                return <Row justify={"center"} align={"middle"}>
                    <img src={Global.getSvgIconUrl(txt, {size: 40, color: 'gray'})} alt={'预览图'}/>
                </Row>
            }
        })
        return cols
    }, [config?.columns])

    if (!config || checkConfigIsValid()) {
        return checkConfigIsValid() as any
    }


    return <>
        <EditableTable<SvgIconType>
            onGetData={onGetData}
            onAddRecord={onAddRecord}
            onModifyRecord={onModifyRecord}
            onDeleteRecord={onDeleteRecord}
            defaultAddRecord={{}}
            operations={getOperations}
            header={header}
            {...config}
            columns={previewColumns}
            {...props}
        />
    </>
}


export default SvgIconList


interface SvgIconSelectorPropsType extends BaseFormItemPropsType<string>, Omit<UploadProps,'onChange'>{
    maxCount?: number,
    children?: ReactNode
}

export const SvgIconSelector = ({value, onChange, maxCount = 1, children,...rest}: SvgIconSelectorPropsType) => {

    const fileList = useMemo<UploadFile[]>(() => {
        return value?.split(',').filter(n => n).map(id => getUploaderFileItemByIconString(id)) || []
    }, [value])


    const handleChange = (files: UploadFile[]) => {
        onChange?.(files.map(file => getFileStringByUploaderFileItem(file)).join(','))
    }


    const [modalVisible, setModalVisible] = useState(false)


    const selector = <Upload fileList={fileList}
                             listType={'picture-card'}
                             onChange={(option) => handleChange(option.fileList)}
                             onPreview={(file) => showSvgIconPreviewModal(file.uid)}
    >
    </Upload>


    return <div>
        <Upload fileList={fileList}
                onChange={(option) => handleChange(option.fileList)}
                onPreview={(file) => showSvgIconPreviewModal(file.uid)}
                {...rest}
        >
            {(maxCount && fileList.length >= maxCount) ? null : <div style={{
                height: '100%',
                width: '100%',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
            }} onClick={(e) => {
                e.preventDefault();
                e.stopPropagation()
                setModalVisible(true)
            }}>
                {children || <Icon title={'添加图标'} className={"add"}/>}
            </div>}
        </Upload>
        <Modal open={modalVisible}
               onCancel={() => setModalVisible(false)}
               onOk={() => setModalVisible(false)}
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
            <SvgIconList primaryKey={'name'} rowSelection={{
                type: 'checkbox',
                selectedRowKeys: fileList.map(item => item.uid),
                onChange: (ids, selectedRows) => onChange?.(selectedRows.map(item => item.name).join(',')),
                getCheckboxProps: (record) => ({
                    disabled: !!((maxCount && fileList.length >= maxCount) && !fileList.map(item => item.uid).includes(record.name))
                }),
            }}
                         operations={(nodes) => nodes[3]} operationWidth={90}
                         header={(h) => [h, fileList.length > 0 && selector]}
            />
        </Modal>
    </div>
}