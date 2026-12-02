<x-filament-widgets::widget>
    <div class="mimi-stat-grid">
        @foreach ($this->getCards() as $card)
            @if ($card['url'])
                <a href="{{ $card['url'] }}" class="mimi-stat">
            @else
                <div class="mimi-stat">
            @endif
                <div class="mimi-stat-label">{{ $card['label'] }}</div>
                <div class="mimi-stat-value">{{ $card['value'] }}</div>
                @if ($card['note'])
                    <div class="mimi-stat-note">{{ $card['note'] }}</div>
                @endif
            @if ($card['url'])
                </a>
            @else
                </div>
            @endif
        @endforeach
    </div>
</x-filament-widgets::widget>
