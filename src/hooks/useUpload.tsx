import {Button, Col, Form, Modal, Row, Select, Space, Switch, Upload} from "antd";
import Icon from "../components/Icon";
import useRequest from "./useRequest";
import {baseSelectOptionRequest} from "../request/selectOptionRequest";
import {getParsedJsonAsync} from "../utils/common";
import styles from '../styles/modal.module.scss'
import {FileType, uploadFile, UploadFileType} from "../request/fileRequest";
import {UploadFile} from "antd/lib/upload/interface";
import {showFailMessage} from "../utils/message";
import ColumnBooleanSelector from "../components/form/ColumnBooleanSelector";

function Uploader({onUploaded}:{onUploaded:(files:FileType[])=>void}){
    const {data} = useRequest(baseSelectOptionRequest.getByUniqueKey,{
        defaultParams:['file_types']
    })

    const [form] = Form.useForm<UploadFileType&{
        file:UploadFile[]
    }>()

    const normFile = (e: any) => {
        console.log('Upload event:', e);
        if (Array.isArray(e)) {
            return e;
        }
        return e?.fileList;
    };

    const handleSubmit = async()=>{
        const res = await form.validateFields()
        console.log(res)
        res.file = res.file.map((file:any)=>file.originFileObj)
        return uploadFile(res).then(res=>{
            if(res.success){
                onUploaded?.(res.data)
            }else {
                showFailMessage(res.msg||'上传失败！')
            }
        })
    }

    const handleReset = ()=>{
        form.resetFields()
    }


    return <Form form={form} initialValues={{type:'file',isPublic:'Y',uploadAddress:'local'}}>
        <Form.Item name={'file'} valuePropName="fileList" getValueFromEvent={normFile} rules={[{required:true,message:'文件不能为空'}]}>
            <Upload.Dragger beforeUpload={()=>false}>
                <Row justify={"center"} align={"middle"} gutter={[0,5]}>
                    <Col span={24}><Icon className={"add"}/></Col>
                    <Col span={24}><p>拖拽/点击上传</p></Col>
                </Row>
            </Upload.Dragger>
        </Form.Item>
        <Form.Item name={'type'} label={'类型'} rules={[{required:true,message:'类型不能为空'}]}>
            <Select options={getParsedJsonAsync(data?.options,[])}/>
        </Form.Item>
        <Row>
            <Col span={12}>
                <Form.Item name={'isPublic'} label={'是否公开'}>
                    <ColumnBooleanSelector/>
                </Form.Item>
            </Col>
            <Col span={12}>
                <Form.Item name={'uploadAddress'} label={'上传地址'}>
                    <Select options={[{label:'云存储',value:'cloud'},{label:'本地服务器',value:'local'}]}/>
                </Form.Item>
            </Col>
        </Row>
        <Row style={{padding:'16px'}} gutter={16}>
            <Col>
                <Button onClick={handleReset}>重置</Button>
            </Col>
            <Col>
                <Button onClick={handleSubmit} type="primary">确定</Button>
            </Col>
        </Row>
    </Form>
}

function useUpload(){
    const showUploader = ():Promise<FileType[]> =>{
        return new Promise((resolve, reject)=>{
            const modal = Modal.info({
                title:'文件上传',
                content:<Uploader onUploaded={(files)=>{
                    modal.destroy()
                    resolve(files)
                }}/>,
                icon:null,
                closable:true,
                wrapClassName:styles.noFooterModal
            })
        })
    }

    return {showUploader}
}

export default useUpload