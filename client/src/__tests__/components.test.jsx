import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import GeneratorForm from '../components/GeneratorForm.jsx';
import SuggestionsList from '../components/SuggestionsList.jsx';
import FavoritesList from '../components/FavoritesList.jsx';

describe('GeneratorForm', () => {
  const defaultProps = {
    form: { keywords: '' },
    loading: false,
    hydrating: false,
    error: '',
    message: '',
    handleChange: vi.fn(),
    handleGenerate: vi.fn(),
  };

  it('renders keyword input and generate button', () => {
    render(<GeneratorForm {...defaultProps} />);
    expect(screen.getByPlaceholderText('tech, smart, ai')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /generate/i })).toBeInTheDocument();
  });

  it('disables button while loading', () => {
    render(<GeneratorForm {...defaultProps} loading={true} />);
    expect(screen.getByRole('button', { name: /generating/i })).toBeDisabled();
  });

  it('disables button while hydrating', () => {
    render(<GeneratorForm {...defaultProps} hydrating={true} />);
    expect(screen.getByRole('button', { name: /generate/i })).toBeDisabled();
  });

  it('calls handleChange on input', () => {
    const handleChange = vi.fn();
    render(<GeneratorForm {...defaultProps} handleChange={handleChange} />);
    fireEvent.change(screen.getByPlaceholderText('tech, smart, ai'), {
      target: { value: 'test' },
    });
    expect(handleChange).toHaveBeenCalled();
  });

  it('calls handleGenerate on submit', () => {
    const handleGenerate = vi.fn();
    render(<GeneratorForm {...defaultProps} handleGenerate={handleGenerate} />);
    fireEvent.submit(screen.getByRole('button', { name: /generate/i }).closest('form'));
    expect(handleGenerate).toHaveBeenCalled();
  });

  it('shows success banner when message is set', () => {
    render(<GeneratorForm {...defaultProps} message="Names generated" />);
    expect(screen.getByText('Names generated')).toBeInTheDocument();
  });

  it('shows error banner when error is set', () => {
    render(<GeneratorForm {...defaultProps} error="Something went wrong" />);
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
  });
});

describe('SuggestionsList', () => {
  const defaultProps = {
    suggestions: [],
    history: [],
    savedNameSet: new Set(),
    lastHistoryId: null,
    onSaveFavorite: vi.fn(),
    onCopyName: vi.fn(),
  };

  it('shows empty state when no suggestions', () => {
    render(<SuggestionsList {...defaultProps} />);
    expect(screen.getByText('No suggestions yet')).toBeInTheDocument();
  });

  it('renders suggestion cards', () => {
    const suggestions = [
      { name: 'TechFlow', score: 85, domainAvailable: true },
      { name: 'SmartLab', score: 72, domainAvailable: false },
    ];
    render(<SuggestionsList {...defaultProps} suggestions={suggestions} />);
    expect(screen.getByText('TechFlow')).toBeInTheDocument();
    expect(screen.getByText('SmartLab')).toBeInTheDocument();
  });

  it('shows domain tags', () => {
    const suggestions = [
      { name: 'TechFlow', score: 85, domainAvailable: true },
    ];
    render(<SuggestionsList {...defaultProps} suggestions={suggestions} />);
    expect(screen.getByText('.com free')).toBeInTheDocument();
  });

  it('shows "Saved" for already saved names', () => {
    const suggestions = [
      { name: 'TechFlow', score: 85, domainAvailable: null },
    ];
    render(
      <SuggestionsList
        {...defaultProps}
        suggestions={suggestions}
        savedNameSet={new Set(['techflow'])}
      />
    );
    expect(screen.getByText('Saved')).toBeDisabled();
  });

  it('calls onSaveFavorite when save clicked', () => {
    const onSaveFavorite = vi.fn();
    const suggestions = [
      { name: 'TechFlow', score: 85, domainAvailable: null },
    ];
    render(
      <SuggestionsList
        {...defaultProps}
        suggestions={suggestions}
        onSaveFavorite={onSaveFavorite}
      />
    );
    fireEvent.click(screen.getByText('Save'));
    expect(onSaveFavorite).toHaveBeenCalledWith(suggestions[0], null);
  });

  it('calls onCopyName when copy clicked', () => {
    const onCopyName = vi.fn();
    const suggestions = [
      { name: 'TechFlow', score: 85, domainAvailable: null },
    ];
    render(
      <SuggestionsList
        {...defaultProps}
        suggestions={suggestions}
        onCopyName={onCopyName}
      />
    );
    fireEvent.click(screen.getByText('Copy'));
    expect(onCopyName).toHaveBeenCalledWith('TechFlow');
  });
});

describe('FavoritesList', () => {
  const defaultProps = {
    favorites: [],
    onDeleteFavorite: vi.fn(),
  };

  it('shows empty state when no favorites', () => {
    render(<FavoritesList {...defaultProps} />);
    expect(
      screen.getByText('No favorites yet. Save a generated name to pin it here.')
    ).toBeInTheDocument();
  });

  it('renders favorite items', () => {
    const favorites = [
      { _id: '1', name: 'TechFlow', keywords: ['tech', 'flow'] },
      { _id: '2', name: 'SmartLab', keywords: ['smart'] },
    ];
    render(<FavoritesList {...defaultProps} favorites={favorites} />);
    expect(screen.getByText('TechFlow')).toBeInTheDocument();
    expect(screen.getByText('SmartLab')).toBeInTheDocument();
  });

  it('calls onDeleteFavorite on remove', () => {
    const onDeleteFavorite = vi.fn();
    const favorites = [
      { _id: '1', name: 'TechFlow', keywords: ['tech'] },
    ];
    render(
      <FavoritesList {...defaultProps} favorites={favorites} onDeleteFavorite={onDeleteFavorite} />
    );
    fireEvent.click(screen.getByText('Remove'));
    expect(onDeleteFavorite).toHaveBeenCalledWith('1', 'TechFlow');
  });
});
