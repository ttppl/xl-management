import {BaseFormItemPropsType, Nullable} from "../../types/commonTypes";
import {Editor} from '@tinymce/tinymce-react';

function RichTextEditor ({value,onChange,...rest}:BaseFormItemPropsType<Nullable<string>>){
    return <Editor
        value={value||''}
        onEditorChange={onChange}
        // onChange={(e,editor)=>onChange?.(editor.getContent())}
        tinymceScriptSrc={'/tinymce/tinymce.min.js'}
        apiKey={'61i55z680p3kb09xtx0uxqesnaeneimh9mrb6v6j9mhvqv3t'}
        init={{
            height: 500,
            menubar: true,
            language: 'zh-Hans',
            plugins: [
                'advlist', 'autolink', 'lists', 'link', 'image', 'charmap', 'preview', 'anchor',
                'searchreplace', 'visualblocks', 'code', 'fullscreen',
                'insertdatetime', 'media', 'table', 'code', 'help', 'wordcount'
            ],
            toolbar: 'undo redo | formatselect | ' +
                'bold italic backcolor | alignleft aligncenter ' +
                'alignright alignjustify | bullist numlist outdent indent | ' +
                'removeformat |fullscreen help',
            content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }'
        }}
    />
}

export default RichTextEditor