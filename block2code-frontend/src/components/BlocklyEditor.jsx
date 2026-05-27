import React, { useEffect, useRef, forwardRef, useImperativeHandle } from 'react';
import * as Blockly from 'blockly';
import { defineCustomBlocks, toolboxXml, generateRobotProgramCode } from '../data/blocklyConfig';

defineCustomBlocks();

const LS_WORKSPACE_PREFIX = 'block2code_workspace_v3_';

const BlocklyEditor = forwardRef(function BlocklyEditor({ disabled, workspaceLevelId }, ref) {
  const divRef = useRef(null);
  const workspaceRef = useRef(null);
  const saveTimeoutRef = useRef(null);

  useEffect(() => {
    if (!divRef.current || workspaceRef.current) return;

    const addStartBlock = (ws) => {
      const existing = ws.getBlocksByType('start_program', false);
      if (existing.length > 0) return;
      const block = ws.newBlock('start_program');
      block.initSvg();
      block.render();
      const metrics = ws.getMetrics();
      const toolboxW = ws.getToolbox()?.getWidth() || 200;
      const centerX = toolboxW + ((metrics?.viewWidth || 400) - toolboxW) / 2 - 80;
      block.moveBy(Math.max(centerX, toolboxW + 20), 30);
    };

    workspaceRef.current = Blockly.inject(divRef.current, {
      toolbox: toolboxXml,
      scrollbars: true,
      zoom: {
        controls: true,
        wheel: true,
        startScale: 1.0,
        maxScale: 2,
        minScale: 0.5,
        scaleSpeed: 1.2,
      },
      grid: {
        spacing: 24,
        length: 4,
        colour: 'rgba(42,53,96,0.4)',
        snap: true,
      },
      theme: {
        name: 'codequest',
        base: Blockly.Themes.Classic,
        componentStyles: {
          workspaceBackgroundColour: '#0f1628',
          toolboxBackgroundColour: '#151d35',
          toolboxForegroundColour: '#8896b8',
          flyoutBackgroundColour: '#1a2240',
          flyoutForegroundColour: '#e8edf8',
          flyoutOpacity: 0.95,
          scrollbarColour: '#3a4a7a',
          insertionMarkerColour: '#4f9eff',
          insertionMarkerOpacity: 0.5,
          cursorColour: '#4f9eff',
        },
      },
      renderer: 'zelos',
    });

    const ws = workspaceRef.current;
    const storageKey =
      workspaceLevelId != null ? `${LS_WORKSPACE_PREFIX}${workspaceLevelId}` : null;

    let loaded = false;
    if (storageKey) {
      try {
        const raw = localStorage.getItem(storageKey);
        if (raw) {
          const state = JSON.parse(raw);
          Blockly.serialization.workspaces.load(state, ws, { recordUndo: false });
          loaded = true;
        }
      } catch (_) {  }
    }

    if (!loaded) addStartBlock(ws);

    function persistWorkspace() {
      if (!workspaceRef.current || !storageKey) return;
      try {
        const state = Blockly.serialization.workspaces.save(workspaceRef.current);
        localStorage.setItem(storageKey, JSON.stringify(state));
      } catch (_) {}
    }

    function schedulePersist() {
      clearTimeout(saveTimeoutRef.current);
      saveTimeoutRef.current = setTimeout(persistWorkspace, 450);
    }

    ws.addChangeListener((event) => {
      if (!event.isUiEvent) schedulePersist();
    });

    const toolbox = workspaceRef.current.getToolbox();
    if (toolbox) {
      const origFn = toolbox.clearSelection?.bind(toolbox);
      if (toolbox.getFlyout && toolbox.getFlyout()) {
        const flyout = toolbox.getFlyout();
        flyout.autoClose = false;
      }
      if (toolbox.setSelectedItem) {
        const origSet = toolbox.setSelectedItem.bind(toolbox);
        toolbox.setSelectedItem = (item) => {
          origSet(item);
          if (toolbox.getFlyout && toolbox.getFlyout()) {
            toolbox.getFlyout().autoClose = false;
          }
        };
      }
    }

    workspaceRef.current.addChangeListener((e) => {
      if (e.type === Blockly.Events.BLOCK_CREATE) {
        const tb = workspaceRef.current.getToolbox();
        if (tb?.getFlyout && tb.getFlyout()) {
          tb.getFlyout().autoClose = false;
        }
      }
    });

    return () => {
      clearTimeout(saveTimeoutRef.current);
      if (workspaceRef.current && storageKey) {
        try {
          const state = Blockly.serialization.workspaces.save(workspaceRef.current);
          localStorage.setItem(storageKey, JSON.stringify(state));
        } catch (_) {}
      }
      const legacyOverlay = document.getElementById('blockly-lock-overlay');
      if (legacyOverlay) legacyOverlay.remove();
      if (workspaceRef.current) {
        workspaceRef.current.dispose();
        workspaceRef.current = null;
      }
    };
  }, [workspaceLevelId]);

  useEffect(() => {
    document.getElementById('blockly-lock-overlay')?.remove();
  }, []);

  useEffect(() => {
    if (!workspaceRef.current) return;

    if (disabled) {
      workspaceRef.current.setResizesEnabled(false);
      if (divRef.current) divRef.current.style.opacity = '0.6';
      try { Blockly.WidgetDiv.hide(); } catch (_) {}
      try { Blockly.DropDownDiv.hide(); } catch (_) {}
    } else {
      if (divRef.current) divRef.current.style.opacity = '1';
      workspaceRef.current.setResizesEnabled(true);
    }
  }, [disabled]);

  useImperativeHandle(ref, () => ({
    getBlockCount: () => {
      if (!workspaceRef.current) return 0;
      const ws = workspaceRef.current;
      let count = 0;
      const countChain = (block) => {
        if (!block) return;
        count++;
        block.inputList.forEach(input => {
          if (input.type === 3 ) {
            countChain(input.connection?.targetBlock());
          }
        });
        countChain(block.getNextBlock());
      };
      const startBlocks = ws.getBlocksByType('start_program', false);
      if (startBlocks.length > 0) countChain(startBlocks[0].getNextBlock());
      ws.getBlocksByType('checkpoint_define', false).forEach(b => {
        countChain(b.getInputTargetBlock('STACK'));
      });
      return count;
    },
    getCode: () => {
      if (!workspaceRef.current) return '';
      try {
        return generateRobotProgramCode(workspaceRef.current);
      } catch (e) {
        console.error('Code generation error:', e);
        return '';
      }
    },
    reset: () => {
      if (!workspaceRef.current) return;
      const allBlocks = workspaceRef.current.getAllBlocks(false);
      allBlocks.forEach(b => {
        if (b.type !== 'start_program') b.dispose(false);
      });
      const existing = workspaceRef.current.getBlocksByType('start_program', false);
      if (existing.length === 0) {
        const block = workspaceRef.current.newBlock('start_program');
        block.initSvg();
        block.render();
        const metrics = workspaceRef.current.getMetrics();
        const toolboxW = workspaceRef.current.getToolbox()?.getWidth() || 200;
        const centerX = toolboxW + ((metrics?.viewWidth || 400) - toolboxW) / 2 - 80;
        block.moveBy(Math.max(centerX, toolboxW + 20), 30);
      }
    },
  }));

  return (
    <div style={{ position: 'relative', flex: 1, minHeight: 0 }}>
      <div
        ref={divRef}
        style={{
          width: '100%',
          height: '100%',
          borderRadius: 12,
          overflow: 'hidden',
          transition: 'opacity 0.3s ease',
        }}
      />
      {disabled && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 100,
            cursor: 'not-allowed',
            background: 'transparent',
          }}
          aria-hidden
        />
      )}
    </div>
  );
});

export default BlocklyEditor;
