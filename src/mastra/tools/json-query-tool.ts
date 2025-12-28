import { createTool } from '@mastra/core/tools';
import { z } from 'zod';
import fs from 'fs/promises';
import { processJsonQuery } from './json-utils';

export const jsonQueryTool = createTool({
    id: 'json-query',
    description: 'Query JSON data from a local file using JSONPath syntax and advanced operations (sort, filter, math, date, group)',
    inputSchema: z.object({
        filePath: z.string().describe('Path to the JSON file'),
        jsonPath: z.string().describe('JSONPath expression with optional operations (e.g. $.store.book[*].author, $.projects.sort(title), $.education.avg(GPA))'),
    }),
    outputSchema: z.object({
        result: z.any(),
    }),
    execute: async ({ context }) => {
        try {
            const { filePath, jsonPath } = context;
            const fileContent = await fs.readFile(filePath, 'utf-8');
            const jsonData = JSON.parse(fileContent);

            const result = await processJsonQuery(jsonData, jsonPath);

            return { result };
        } catch (error: any) {
            throw new Error(`JSON query failed: ${error.message}`);
        }
    },
});

export const jsonFilterTool = createTool({
    id: 'json-filter',
    description: 'Filter JSON data from a local file using a base path and a condition.',
    inputSchema: z.object({
        filePath: z.string().describe('Path to the JSON file'),
        jsonPath: z.string().describe('Base JSONPath expression (e.g. $.store.book)'),
        condition: z.string().describe('Filter condition (e.g. @.price < 10, @.author.contains("John"))'),
    }),
    outputSchema: z.object({
        result: z.any(),
    }),
    execute: async ({ context }) => {
        try {
            const { filePath, jsonPath, condition } = context;
            const fileContent = await fs.readFile(filePath, 'utf-8');
            const jsonData = JSON.parse(fileContent);

            const fullQuery = `${jsonPath}[?(${condition})]`;
            const result = await processJsonQuery(jsonData, fullQuery);

            return { result };
        } catch (error: any) {
            throw new Error(`JSON filter failed: ${error.message}`);
        }
    },
});
