import {BaseFormItemPropsType, Nullable} from "../../../types/commonTypes";
import {Modal, Upload} from "antd";
import * as React from "react";
import {useMemo, useState} from "react";
import {UploadFile, UploadProps} from "antd/lib/upload/interface";
import IconLocal from "../../IconLocal";
import FileListSelector from "./FileListSelector";
import {
    getFileStringByUploaderFileItem,
    getUploaderFileItemByFileString,
    showFilePreviewModal
} from "../../../utils/antdUtil";


interface FileUploaderPropsType{
    type?:'img'|'all'
}

function FileUploader ({value,onChange,data,maxCount=1,children,type,...rest}:BaseFormItemPropsType<Nullable<string>>&UploadProps&FileUploaderPropsType){

    const fileList = useMemo<UploadFile[]>(()=> {
        return value?.split(',').filter(n=>n).map(id => getUploaderFileItemByFileString(id)) || []
    },[value])


    const handleChange= (files:UploadFile[])=>{
        onChange?.(files.map(file=>getFileStringByUploaderFileItem(file)).join(','))
    }

    const [modalVisible,setModalVisible] = useState(false)

    return <>
        <Upload fileList={fileList}
                onChange={(option)=>handleChange(option.fileList)}
                onPreview={(file)=>showFilePreviewModal(file.uid)}
                {...rest}
        >
            {(maxCount&&fileList.length>=maxCount)?null:<div style={{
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
                {children || <IconLocal title={'添加图片'} className={"add"}/>}
            </div>}
        </Upload>
        <Modal open={modalVisible}
               // destroyOnClose
               style={{
                   top:'5vh'
               }}
               width={'90vw'}
               bodyStyle={{
                   maxHeight:'80vh',
                   overflow:'auto'
               }}
               onCancel={()=>setModalVisible(false)}
               onOk={()=>setModalVisible(false)}
               cancelText={'取消'}
               okText={'确认'}
               closable
        >
            <FileListSelector fileList={fileList} onChange={handleChange} maxCount={maxCount} type={type||'img'}/>
        </Modal>
    </>
}

export default FileUploader
