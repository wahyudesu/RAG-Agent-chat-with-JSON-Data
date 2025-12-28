import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import fs from 'fs/promises';
import path from 'path';

async function getKnowledgeBasePath() {
    const possiblePaths = [
        path.resolve(process.cwd(), 'src/mastra/knowledge_base.json'),
        path.resolve(process.cwd(), 'knowledge_base.json'),
    ];

    for (const p of possiblePaths) {
        try {
            await fs.access(p);
            return p;
        } catch {
            continue;
        }
    }
    throw new Error(`Could not find knowledge_base.json`);
}

function summarizeStructure(data: any, path: string = '$'): any {
    if (Array.isArray(data)) {
        if (data.length === 0) return 'empty array';
        const item = data[0];
        return {
            type: 'array',
            length: data.length,
            itemStructure: summarizeStructure(item, `${path}[0]`)
        };
    } else if (typeof data === 'object' && data !== null) {
        const keys: Record<string, any> = {};
        for (const key of Object.keys(data)) {
            const val = data[key];
            if (Array.isArray(val)) {
                keys[key] = `array of ${typeof val[0] === 'object' ? 'objects' : typeof val[0]} (count: ${val.length})`;
            } else if (typeof val === 'object' && val !== null) {
                keys[key] = 'object';
            } else {
                keys[key] = `${typeof val} (example: ${JSON.stringify(val).slice(0, 30)}${JSON.stringify(val).length > 30 ? '...' : ''})`;
            }
        }
        return keys;
    }
    return typeof data;
}

export const discoveryTool = createTool({
    id: 'get-knowledge-structure',
    description: 'Use this tool to discover the available keys and structure of the knowledge base. This helps you find the correct field names (especially Indonesian keys).',
    inputSchema: z.object({}),
    outputSchema: z.object({
        structure: z.any(),
    }),
    execute: async () => {
        try {
            const absolutePath = await getKnowledgeBasePath();
            const fileContent = await fs.readFile(absolutePath, 'utf-8');
            const jsonData = JSON.parse(fileContent);

            const structure = summarizeStructure(jsonData);

            return { structure };
        } catch (error: any) {
            throw new Error(`Discovery failed: ${error.message}`);
        }
    },
});
