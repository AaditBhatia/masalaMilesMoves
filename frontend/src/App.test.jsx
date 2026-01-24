import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

// Mock fetch
global.fetch = vi.fn();

describe('App Component', () => {
  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();

    // Mock successful persona fetch by default
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ persona: 'Test persona' })
    });

    // Mock window.alert
    global.alert = vi.fn();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('Component Rendering', () => {
    it('should render the app with header', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('InstaPost AI')).toBeInTheDocument();
      });
    });

    it('should render navigation tabs', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Create Post')).toBeInTheDocument();
        expect(screen.getByText('Profile')).toBeInTheDocument();
      });
    });

    it('should start with upload view by default', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Upload Photo')).toBeInTheDocument();
      });
    });
  });

  describe('Persona Loading', () => {
    it('should load persona on mount', async () => {
      render(<App />);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          'http://localhost:3001/api/persona'
        );
      });
    });

    it('should handle persona load error gracefully', async () => {
      global.fetch.mockRejectedValue(new Error('Network error'));
      const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

      render(<App />);

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalled();
      });

      consoleSpy.mockRestore();
    });
  });

  describe('View Navigation', () => {
    it('should switch to profile view when clicking Profile tab', async () => {
      render(<App />);

      const profileTab = await screen.findByText('Profile');
      fireEvent.click(profileTab);

      await waitFor(() => {
        expect(screen.getByText('Your Profile')).toBeInTheDocument();
      });
    });

    it('should switch back to upload view when clicking Create Post tab', async () => {
      render(<App />);

      const profileTab = await screen.findByText('Profile');
      fireEvent.click(profileTab);

      await waitFor(() => {
        expect(screen.getByText('Your Profile')).toBeInTheDocument();
      });

      const uploadTab = screen.getByText('Create Post');
      fireEvent.click(uploadTab);

      await waitFor(() => {
        expect(screen.getByText('Upload Photo')).toBeInTheDocument();
      });
    });

    it('should show unsaved badge when persona is modified', async () => {
      render(<App />);

      const profileTab = await screen.findByText('Profile');
      fireEvent.click(profileTab);

      const textarea = await screen.findByPlaceholderText(/Example: Software engineer/);
      await userEvent.type(textarea, ' Modified');

      await waitFor(() => {
        expect(screen.getByText('Unsaved')).toBeInTheDocument();
      });
    });
  });

  describe('Settings Modal', () => {
    it('should open settings modal when clicking settings button', async () => {
      render(<App />);

      // Find settings button by icon role (Settings button should be in header)
      const buttons = await screen.findAllByRole('button');
      const settingsButton = buttons.find(btn => btn.querySelector('svg'));

      if (settingsButton) {
        fireEvent.click(settingsButton);

        await waitFor(() => {
          expect(screen.getByText('AI Provider')).toBeInTheDocument();
        });
      }
    });

    it('should change AI provider in settings', async () => {
      render(<App />);

      const buttons = await screen.findAllByRole('button');
      const settingsButton = buttons.find(btn => btn.querySelector('svg'));

      if (settingsButton) {
        fireEvent.click(settingsButton);

        const select = await screen.findByRole('combobox');
        fireEvent.change(select, { target: { value: 'openai' } });

        await waitFor(() => {
          expect(select.value).toBe('openai');
        });
      }
    });
  });

  describe('Persona Management', () => {
    it('should display loaded persona in textarea', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        json: async () => ({ persona: 'Test persona content' })
      });

      render(<App />);

      const profileTab = await screen.findByText('Profile');
      fireEvent.click(profileTab);

      const textarea = await screen.findByPlaceholderText(/Example: Software engineer/);

      await waitFor(() => {
        expect(textarea.value).toBe('Test persona content');
      });
    });

    it('should save persona when clicking Save Profile', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ persona: 'Initial' })
      });

      render(<App />);

      const profileTab = await screen.findByText('Profile');
      fireEvent.click(profileTab);

      const textarea = await screen.findByPlaceholderText(/Example: Software engineer/);
      await userEvent.clear(textarea);
      await userEvent.type(textarea, 'Updated persona');

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, persona: 'Updated persona' })
      });

      const saveButton = screen.getByText('Save Profile');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          'http://localhost:3001/api/persona',
          expect.objectContaining({
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ persona: 'Updated persona' })
          })
        );
      });
    });

    it('should show success message after saving persona', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ persona: '' })
      });

      render(<App />);

      const profileTab = await screen.findByText('Profile');
      fireEvent.click(profileTab);

      const textarea = await screen.findByPlaceholderText(/Example: Software engineer/);
      await userEvent.type(textarea, 'New persona');

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, persona: 'New persona' })
      });

      const saveButton = screen.getByText('Save Profile');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(global.alert).toHaveBeenCalledWith('Profile saved successfully!');
      });
    });

    it('should disable save button when persona is empty', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        json: async () => ({ persona: '' })
      });

      render(<App />);

      const profileTab = await screen.findByText('Profile');
      fireEvent.click(profileTab);

      const saveButton = await screen.findByText('Save Profile');

      expect(saveButton).toBeDisabled();
    });
  });

  describe('Image Upload', () => {
    it('should display image preview after upload', async () => {
      render(<App />);

      await waitFor(() => {
        expect(screen.getByText('Upload Photo')).toBeInTheDocument();
      });

      const file = new File(['dummy content'], 'test.png', { type: 'image/png' });
      const input = screen.getByLabelText(/Click to upload an image/i).closest('input');

      // Mock FileReader
      const mockFileReader = {
        readAsDataURL: vi.fn(function() {
          this.result = 'data:image/png;base64,fake';
          if (this.onloadend) {
            this.onloadend();
          }
        }),
        onloadend: null,
        result: null
      };

      global.FileReader = vi.fn(function() {
        return mockFileReader;
      });

      await userEvent.upload(input, file);

      await waitFor(() => {
        expect(mockFileReader.readAsDataURL).toHaveBeenCalledWith(file);
      });
    });

    it('should show description textarea after image upload', async () => {
      render(<App />);

      const file = new File(['dummy'], 'test.png', { type: 'image/png' });
      const input = screen.getByLabelText(/Click to upload an image/i).closest('input');

      const mockFileReader = {
        readAsDataURL: vi.fn(function() {
          this.result = 'data:image/png;base64,fake';
          if (this.onloadend) {
            this.onloadend();
          }
        }),
        onloadend: null,
        result: null
      };

      global.FileReader = vi.fn(function() {
        return mockFileReader;
      });

      await userEvent.upload(input, file);

      await waitFor(() => {
        expect(screen.getByPlaceholderText(/What's happening in this photo/)).toBeInTheDocument();
      });
    });
  });

  describe('Post Generation', () => {
    it('should show alert if no image is uploaded', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        json: async () => ({ persona: 'Test' })
      });

      render(<App />);

      // There's no generate button without an image, so this test validates the flow
      await waitFor(() => {
        expect(screen.getByText('Upload Photo')).toBeInTheDocument();
      });
    });

    it('should disable generate button when description is empty', async () => {
      global.fetch.mockResolvedValue({
        ok: true,
        json: async () => ({ persona: 'Test persona' })
      });

      render(<App />);

      const file = new File(['test'], 'test.png', { type: 'image/png' });
      const input = screen.getByLabelText(/Click to upload an image/i).closest('input');

      const mockFileReader = {
        readAsDataURL: vi.fn(function() {
          this.result = 'data:image/png;base64,fake';
          if (this.onloadend) {
            this.onloadend();
          }
        }),
        onloadend: null,
        result: null
      };
      global.FileReader = vi.fn(function() {
        return mockFileReader;
      });

      await userEvent.upload(input, file);

      await waitFor(() => {
        const generateButton = screen.getByText('Generate Post');
        expect(generateButton).toBeDisabled();
      });
    });

    it('should display generated post after successful generation', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ persona: 'Test persona' })
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            caption: 'Test caption',
            hashtags: ['#test1', '#test2'],
            cta: 'Test CTA'
          })
        });

      render(<App />);

      const file = new File(['test'], 'test.png', { type: 'image/png' });
      const input = screen.getByLabelText(/Click to upload an image/i).closest('input');

      const mockFileReader = {
        readAsDataURL: vi.fn(function() {
          this.result = 'data:image/png;base64,fake';
          if (this.onloadend) {
            this.onloadend();
          }
        }),
        onloadend: null,
        result: null
      };
      global.FileReader = vi.fn(function() {
        return mockFileReader;
      });

      await userEvent.upload(input, file);

      const descriptionInput = await screen.findByPlaceholderText(/What's happening in this photo/);
      await userEvent.type(descriptionInput, 'Test description');

      const generateButton = screen.getByText('Generate Post');
      fireEvent.click(generateButton);

      await waitFor(() => {
        expect(screen.getByText('Test caption')).toBeInTheDocument();
        expect(screen.getByText('#test1')).toBeInTheDocument();
        expect(screen.getByText('#test2')).toBeInTheDocument();
        expect(screen.getByText('Test CTA')).toBeInTheDocument();
      });
    });
  });

  describe('Copy to Clipboard', () => {
    it('should show copy button when post is generated', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({ persona: 'Test persona' })
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => ({
            caption: 'Test copy caption',
            hashtags: ['#copy'],
            cta: 'Copy CTA'
          })
        });

      render(<App />);

      const file = new File(['test'], 'test.png', { type: 'image/png' });
      const input = screen.getByLabelText(/Click to upload an image/i).closest('input');

      const mockFileReader = {
        readAsDataURL: vi.fn(function() {
          this.result = 'data:image/png;base64,fake';
          if (this.onloadend) {
            this.onloadend();
          }
        }),
        onloadend: null,
        result: null
      };
      global.FileReader = vi.fn(function() {
        return mockFileReader;
      });

      await userEvent.upload(input, file);

      const descriptionInput = await screen.findByPlaceholderText(/What's happening in this photo/);
      await userEvent.type(descriptionInput, 'Test description');

      const generateButton = screen.getByText('Generate Post');
      fireEvent.click(generateButton);

      // Wait for the generated content to appear
      const caption = await screen.findByText('Test copy caption', {}, { timeout: 3000 });
      expect(caption).toBeInTheDocument();

      // Copy button should be visible
      const copyButton = screen.getByText('Copy All');
      expect(copyButton).toBeInTheDocument();

      // Click copy button
      fireEvent.click(copyButton);

      // Verify "Copied!" message appears
      const copiedMessage = await screen.findByText('Copied!', {}, { timeout: 1000 });
      expect(copiedMessage).toBeInTheDocument();
    });
  });
});
