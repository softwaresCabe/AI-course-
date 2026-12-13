Before a model does any "thinking", your text is chopped into tokens and turned into vectors. Those two steps quietly decide your costs, your context limits and a surprising number of model quirks.

## The problem

Here are three things engineers run into in their first month with LLMs:

- The same support macro costs noticeably more in some languages than in English.
- A model handles prose well but fumbles digit-level tasks on long order numbers.
- A trailing space in a prompt template changes the output.

None of these is about intelligence. **They're all tokenizer effects**, and they make sense once you've seen how tokenization works.

## The technique: text → tokens → vectors

### Step 1: subword tokenization

Models consume integers, so text is split into pieces from a fixed vocabulary:

| Approach | Vocabulary | Sequence length | Unknown words |
|---|---|---|---|
| Characters or bytes | Tiny | Very long | Never a problem |
| Whole words | Huge | Short | Can't represent them |
| **Subwords** (the standard) | Tens to hundreds of thousands | Moderate | Split into known pieces |

With modern tokenizers, English averages roughly **four characters per token**. Code and many other languages use more tokens for the same content, so they cost more and fill the context faster.

### Step 2: byte-pair encoding (BPE)

BPE learns the subword vocabulary from data: start from single symbols, repeatedly merge the most frequent adjacent pair, and record each merge. Here's a complete toy version you can run:

```python
from collections import Counter

def train_bpe(words, num_merges):
    vocab = Counter(tuple(w) for w in words)          # each word as a tuple of characters
    merges = []
    for _ in range(num_merges):
        pairs = Counter()
        for word, freq in vocab.items():
            for a, b in zip(word, word[1:]):
                pairs[(a, b)] += freq
        if not pairs:
            break
        best = max(pairs, key=pairs.get)              # most frequent adjacent pair
        merges.append(best)
        new_vocab = Counter()
        for word, freq in vocab.items():
            out, i = [], 0
            while i < len(word):
                if i < len(word) - 1 and (word[i], word[i + 1]) == best:
                    out.append(word[i] + word[i + 1]); i += 2
                else:
                    out.append(word[i]); i += 1
            new_vocab[tuple(out)] += freq
        vocab = new_vocab
    return merges, vocab

corpus = "low lower lowest low low newer newest new new wider widest".split()
merges, vocab = train_bpe(corpus, 7)
print(merges)
print(list(vocab))
```

Output:

```text
[('l', 'o'), ('lo', 'w'), ('n', 'e'), ('ne', 'w'), ('e', 'r'), ('e', 's'), ('es', 't')]
[('low',), ('low', 'er'), ('low', 'est'), ('new', 'er'), ('new', 'est'), ('new',), ('w', 'i', 'd', 'er'), ('w', 'i', 'd', 'est')]
```

Frequent words ("low", "new") became single tokens, common suffixes ("er", "est") became reusable pieces, and the rarer "wider" is still partly spelled out. Production tokenizers do the same thing at scale, starting from the 256 possible **bytes** so any string, including emoji, can be encoded. To tokenize new text, they replay the learned merges in order.

### Quirks that follow directly

- **Leading spaces belong to tokens.** " hello" and "hello" are different tokens, so trailing spaces in templates can change what the model sees.
- **Numbers split irregularly.** A long number may become chunks like "123", "456", "7", which helps explain why digit-level tasks were historically hard.
- **Different models, different tokenizers.** Token counts for the same text vary by model family. Use your provider's token-counting endpoint for real numbers.
- **Special tokens are control characters.** Chat templates use reserved tokens to mark roles; frameworks escape user input so it can't inject them.

### Step 3: embeddings

A token ID is just a row index into an **embedding table**, a learned matrix of shape `(vocab_size, d_model)`. Looking up a row is mathematically the same as multiplying a one-hot vector by the table, just much cheaper. Training nudges these vectors so tokens used in similar contexts end up near each other.

Separate **embedding models** apply the same idea to whole passages, producing one vector per text. Similar meanings point in similar directions, measured with cosine similarity:

```python
import numpy as np

def cosine(a, b):
    return float(a @ b / (np.linalg.norm(a) * np.linalg.norm(b)))

refund     = np.array([0.9, 0.1, 0.0, 0.3])   # toy 4-d vectors; real ones have hundreds of dimensions
money_back = np.array([0.8, 0.2, 0.1, 0.4])
weather    = np.array([0.0, 0.9, 0.8, 0.1])
print(round(cosine(refund, money_back), 3), round(cosine(refund, weather), 3))   # 0.978 0.104
```

With a real embedding model (for example via `pip install sentence-transformers`), "I want my money back" and "Please refund my order" score far higher than either does against a sentence about the weather, despite sharing almost no words. That's the engine behind semantic search and retrieval-augmented generation.

## Pitfalls

- **Estimating cost from word counts.** Count tokens with the right tokenizer, especially for code and non-English text.
- **Assuming tokenizers are interchangeable.** A count from one model family's tokenizer is only an estimate for another.
- **Comparing embeddings across models.** Vectors from different embedding models live in different spaces; never mix them in one index.

## Recap

- Text becomes subword tokens learned by algorithms like BPE; English averages about four characters per token.
- Tokenization explains language-dependent costs, number quirks and whitespace sensitivity.
- Embeddings turn token IDs (or whole passages) into vectors where similar meanings sit close together.

**Next:** you'll build attention, the mechanism that lets tokens use each other as context.
