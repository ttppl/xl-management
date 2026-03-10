import Quill from "quill";
import {MutableRefObject} from "react";
import {getParsedJsonAsync} from "../../../../utils/common";
import {showFailMessage} from "../../../../utils/message";

export const toolbarOptions = [
    ['bold', 'italic', 'underline', 'strike'], // toggled buttons
    ['blockquote', 'code-block','link', 'image'],
    [ 'formula'],

    [{ header: 1 }, { header: 2 }], // custom button values
    [{ list: 'ordered' }, { list: 'bullet' }, { list: 'check' }],
    [{ script: 'sub' }, { script: 'super' }], // superscript/subscript
    [{ indent: '-1' }, { indent: '+1' }], // outdent/indent
    [{ direction: 'rtl' }], // text direction

    [{ size: ['small', false, 'large', 'huge'] }], // custom dropdown
    [{ header: [1, 2, 3, 4, 5, 6, false] }],

    [{ color: [] }, { background: [] }], // dropdown with defaults from theme
    [{ font: [] }],
    [{ align: [] }],

    ['clean','full'], // remove formatting button
];

export const initIcon = ()=>{
    const Icons = window.Quill.import('ui/icons');
    // 这里的key和上面定义一致
    Icons['full'] = `<svg t="1772697566167" class="icon" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1824" width="20" height="200"><title>全屏</title><path d="M85.333333 682.666667v128a128 128 0 0 0 128 128h128a42.666667 42.666667 0 0 0 0-85.333334H213.333333a42.666667 42.666667 0 0 1-42.666666-42.666666v-128a42.666667 42.666667 0 0 0-85.333334 0z m597.333334 256h128a128 128 0 0 0 128-128v-128a42.666667 42.666667 0 0 0-85.333334 0v128a42.666667 42.666667 0 0 1-42.666666 42.666666h-128a42.666667 42.666667 0 0 0 0 85.333334z m256-597.333334V213.333333a128 128 0 0 0-128-128h-128a42.666667 42.666667 0 0 0 0 85.333334h128a42.666667 42.666667 0 0 1 42.666666 42.666666v128a42.666667 42.666667 0 0 0 85.333334 0zM341.333333 85.333333H213.333333a128 128 0 0 0-128 128v128a42.666667 42.666667 0 0 0 85.333334 0V213.333333a42.666667 42.666667 0 0 1 42.666666-42.666666h128a42.666667 42.666667 0 0 0 0-85.333334z" fill="#707070" p-id="1825"></path></svg>`
    return Icons
}


export const getCustomToolBarHandler = (editor:MutableRefObject<Quill|undefined>)=>{
    return {
        full:(...args:any)=>{
            const parentNode = editor.current?.root.parentElement?.parentElement
            if(parentNode) {
                if(parentNode.style.position==='fixed'){
                    const originStyle:any = getParsedJsonAsync(parentNode.dataset.style,{})
                    parentNode.style.position = originStyle.position||'';
                    parentNode.style.left = originStyle.left||'';
                    parentNode.style.top = originStyle.top||'';
                    parentNode.style.width = originStyle.width||'';
                    parentNode.style.height = originStyle.height||'';
                    parentNode.style.zIndex = originStyle.zIndex||''
                    parentNode.style.backgroundColor = originStyle.backgroundColor||''
                }else {
                    parentNode.dataset.style = JSON.stringify({
                        position:parentNode.style.position,
                        left:parentNode.style.left,
                        top:parentNode.style.top,
                        width:parentNode.style.width,
                        height:parentNode.style.height,
                        zIndex:parentNode.style.zIndex,
                        backgroundColor:parentNode.style.backgroundColor
                    })
                    parentNode.style.position = 'fixed';
                    parentNode.style.left = '0';
                    parentNode.style.top = '0';
                    parentNode.style.width = '100%';
                    parentNode.style.height = '100%';
                    parentNode.style.zIndex = '9999'
                    parentNode.style.backgroundColor = '#ffffff'
                }
            }
        },
        image:()=>{
            if(!editor.current){
                showFailMessage('编辑器未初始化!')
                return
            }
            const input = document.createElement('input');
            input.type = 'file';
            input.accept = 'image/*';

            input.onchange = (e) => {
                const file = (e.target as HTMLInputElement).files?.[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        if (typeof reader.result ==='string') {
                            editor.current?.insertEmbed(editor.current?.getSelection(true).index||0,'image',reader.result)
                        } else {
                            showFailMessage('读取文件失败');
                        }
                    };
                    reader.readAsDataURL(file);
                } else {
                    showFailMessage('未选择文件')
                }
            };

            input.click();
        }
    }
}
