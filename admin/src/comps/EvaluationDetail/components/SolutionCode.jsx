import React from 'react';
import Highlight from 'react-highlight';

const LANGUAGES = {
    js: 'javascript', jsx: 'javascript', mjs: 'javascript', cjs: 'javascript',
    ts: 'typescript', tsx: 'typescript',
    html: 'xml', htm: 'xml', xml: 'xml', svg: 'xml',
    css: 'css', scss: 'scss', json: 'json', sql: 'sql',
    py: 'python', java: 'java', go: 'go', rs: 'rust',
    c: 'c', h: 'c', cpp: 'cpp', cs: 'csharp',
    sh: 'bash', bash: 'bash', yml: 'yaml', yaml: 'yaml', md: 'markdown',
};

export default function SolutionCode({ path, code, className }) {
    const extension = path.split('.').pop().toLowerCase();
    const language = path ? LANGUAGES[extension] : 'javascript';

    return (
        <div className={className} data-testid="student-solution-code">
            {language ? <Highlight className={language}>{code}</Highlight> : <pre>{code}</pre>}
        </div>
    );
}
