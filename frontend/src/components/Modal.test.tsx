import { act, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import Modal from './Modal';

function TestFormModal() {
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  return (
    <Modal open title="New project" onClose={() => {}}>
      <input id="test-name" value={name} onChange={(e) => setName(e.target.value)} />
      <textarea id="test-desc" value={desc} onChange={(e) => setDesc(e.target.value)} />
    </Modal>
  );
}

describe('Modal focus stability', () => {
  it('keeps focus inside form fields across parent re-renders when typing', () => {
    const container = document.createElement('div');
    document.body.appendChild(container);
    const root = createRoot(container);

    act(() => {
      root.render(<TestFormModal />);
    });

    const input = document.getElementById('test-name') as HTMLInputElement;
    const textarea = document.getElementById('test-desc') as HTMLTextAreaElement;
    expect(document.activeElement).toBe(input);

    // Move focus to textarea and trigger a controlled state update (new inline onClose prop)
    act(() => {
      textarea.focus();
    });
    expect(document.activeElement).toBe(textarea);

    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')?.set;
      setter?.call(textarea, 'hello');
      textarea.dispatchEvent(new Event('input', { bubbles: true }));
    });

    expect(document.activeElement).toBe(textarea);

    act(() => {
      root.unmount();
    });
    container.remove();
  });
});
