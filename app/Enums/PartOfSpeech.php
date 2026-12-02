<?php

declare(strict_types=1);

namespace App\Enums;

enum PartOfSpeech: string
{
    case Noun = 'noun';
    case Verb = 'verb';
    case Adjective = 'adjective';
    case Adverb = 'adverb';
    case Preposition = 'preposition';
    case Pronoun = 'pronoun';
    case Determiner = 'determiner';
    case Numeral = 'numeral';
    case Interjection = 'interjection';
    case Phrase = 'phrase';
}
