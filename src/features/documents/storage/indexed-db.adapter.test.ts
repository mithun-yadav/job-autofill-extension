// @vitest-environment node
import 'fake-indexeddb/auto';

import { beforeEach, describe, expect, it } from 'vitest';

import { IndexedDbAdapter } from './indexed-db.adapter';

async function readBlob(blob: Blob): Promise<string> {
    const buffer = await blob.arrayBuffer();

    return new TextDecoder().decode(buffer);
}

describe('IndexedDbAdapter', () => {
    let adapter: IndexedDbAdapter;
    let databaseSequence = 0;

    beforeEach(() => {
        databaseSequence += 1;

        adapter = new IndexedDbAdapter(
            `job-autofill-test-${databaseSequence}`
        );
    });

    it('should save and retrieve a document', async () => {
        const file = new Blob(['Resume content'], {
            type: 'application/pdf',
        });

        await adapter.save('document-1', file);

        const result = await adapter.get('document-1');

        expect(result).not.toBeNull();
        expect(await result!.text()).toBe('Resume content');
        expect(result?.type).toBe('application/pdf');
    });

    it('should return null for a non-existent document', async () => {
        const result = await adapter.get('missing-document');

        expect(result).toBeNull();
    });

    it('should delete a document', async () => {
        const file = new Blob(['Resume content']);

        await adapter.save('document-1', file);
        await adapter.delete('document-1');

        const result = await adapter.get('document-1');

        expect(result).toBeNull();
    });

    it('should replace an existing document with the same ID', async () => {
        await adapter.save(
            'document-1',
            new Blob(['Old content']),
        );

        await adapter.save(
            'document-1',
            new Blob(['Updated content']),
        );

        const result = await adapter.get('document-1');

        expect(await result!.text()).toBe('Updated content');
    });
});
