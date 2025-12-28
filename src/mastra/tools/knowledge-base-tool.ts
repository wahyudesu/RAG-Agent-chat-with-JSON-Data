import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import fs from 'fs/promises';
import path from 'path';
import { processJsonQuery } from './json-utils';

// Helper to find the file in possible locations
async function getKnowledgeBasePath() {
    const possiblePaths = [
        path.resolve(process.cwd(), 'src/mastra/knowledge_base.json'),
        path.resolve(process.cwd(), 'knowledge_base.json'),
        path.resolve(process.cwd(), '../src/mastra/knowledge_base.json'),
        path.resolve(process.cwd(), '../../src/mastra/knowledge_base.json'),
    ];

    for (const p of possiblePaths) {
        try {
            await fs.access(p);
            return p;
        } catch {
            continue;
        }
    }
    throw new Error(`Could not find knowledge_base.json in any of: ${possiblePaths.join(', ')}`);
}

export const knowledgeBaseTool = createTool({
    id: 'query-knowledge-base',
    description: 'Query the personal knowledge base of Wahyu Ikbal Maulana using JSONPath and advanced operations.',
    inputSchema: z.object({
        query: z.string().describe('JSONPath expression with optional operations (e.g. $.tech_stack, $.projects[?(@.technologies.contains("Python"))], $.education.sort(GPA))'),
    }),
    outputSchema: z.object({
        result: z.any(),
    }),
    execute: async ({ context }) => {
        try {
            const { query } = context;
            const absolutePath = await getKnowledgeBasePath();
            const fileContent = await fs.readFile(absolutePath, 'utf-8');
            const jsonData = JSON.parse(fileContent);

            const result = await processJsonQuery(jsonData, query);

            return { result };
        } catch (error: any) {
            throw new Error(`Knowledge base query failed: ${error.message}`);
        }
    },
});

export const filterKnowledgeBaseTool = createTool({
    id: 'filter-knowledge-base',
    description: 'Filter the personal knowledge base of Wahyu Ikbal Maulana using a base path and a condition.',
    inputSchema: z.object({
        jsonPath: z.string().describe('Base JSONPath expression (e.g. $.projects, $.education)'),
        condition: z.string().describe('Filter condition (e.g. @.technologies.contains("Python"), @.GPA > 3.0)'),
    }),
    outputSchema: z.object({
        result: z.any(),
    }),
    execute: async ({ context }) => {
        try {
            const { jsonPath, condition } = context;
            const absolutePath = await getKnowledgeBasePath();
            const fileContent = await fs.readFile(absolutePath, 'utf-8');
            const jsonData = JSON.parse(fileContent);

            // Construct the full query string for processJsonQuery
            const fullQuery = `${jsonPath}[?(${condition})]`;
            const result = await processJsonQuery(jsonData, fullQuery);

            return { result };
        } catch (error: any) {
            throw new Error(`Knowledge base filter failed: ${error.message}`);
        }
    },
});
