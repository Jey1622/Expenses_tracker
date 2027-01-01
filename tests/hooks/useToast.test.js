import { describe, it, expect, vi, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useToast } from '../../src/hooks/useToast';

describe('useToast hook', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('TC-HOOK-TOAST-001 [Medium] adds and manually dismisses toast notifications', () => {
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.showToast('Saved!', 'success');
      result.current.showToast('Failed!', 'error');
    });

    expect(result.current.toasts).toHaveLength(2);
    expect(result.current.toasts[0].message).toBe('Saved!');
    expect(result.current.toasts[1].type).toBe('error');

    act(() => {
      result.current.dismissToast(result.current.toasts[0].id);
    });

    expect(result.current.toasts).toHaveLength(1);
    expect(result.current.toasts[0].message).toBe('Failed!');
  });

  it('TC-HOOK-TOAST-002 [Low] auto-dismisses toast after 3500ms', () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useToast());

    act(() => {
      result.current.showToast('Auto dismiss test', 'success');
    });
    expect(result.current.toasts).toHaveLength(1);

    act(() => {
      vi.advanceTimersByTime(3500);
    });
    expect(result.current.toasts).toHaveLength(0);
  });
});
