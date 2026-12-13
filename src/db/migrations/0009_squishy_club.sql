CREATE TABLE shop_favorites (
 user_id TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
 product TEXT NOT NULL,
 created_at INTEGER NOT NULL,
 PRIMARY KEY(user_id,product)
);
INSERT INTO blog_posts (id,slug,locale,title,description,category,image,content,date,published,created_at,updated_at) VALUES
('play-dough','three-ways-to-squeeze','en','Three ways to squish a dumpling','A gentle poke, a sideways stretch and one big pop. Try all three on the same bun.','Play tips','/toys/dumpling.webp','A short tap makes the bun wobble. To see the dough really move, change where you press and how long you hold.

## Start with the cheek

Open the [dumpling playground](/dumpling-squishy) and press just below one eye. Release as soon as the eyes close. The cheek springs back while the base stays wide for a moment.

## Pull a pleat

Grab the folds at the top and slide to one side. Try the same movement from the bottom edge. You can steer the stretch with a finger, a trackpad or a mouse.

## Go for the pop

Hold the middle for about 1.6 seconds. Keep pressing to watch the pieces bounce, then release to gather them into a bun again. Turn on the speaker to hear the little crackles leading up to the pop.',1797033600000,1,1797033600000,1797033600000),
('gift-ideas','a-calendar-full-of-notes','en','A calendar full of inside jokes','Three little prompts for turning a toy and a short note into a personal surprise.','Gift ideas','/toys/bunny.webp','The best part of a digital Advent gift is the note your friend reads when they open the door. Start with a memory that only the two of you share.

## Revisit a place

Choose a strawberry for the afternoon you went berry picking. Write one small detail, like the red stain that never came out of your favorite shirt.

## Make a tiny invitation

Send the donut with a time and place for your next coffee. Pick a door that opens before the date you have in mind.

## Leave a clue

Choose the frog and turn a shared joke into a one-line riddle. Ask your friend to send their guess when the door opens.

To get started, ask for their public Advent link. Pick an empty door, add a toy and a note, and complete checkout. The toy lives in their calendar, so there is no delivery address to enter.',1796947200000,1,1796947200000,1796947200000),
('shop-guide','from-screen-to-shelf','en','From screen to shelf','How to pick a real squishy that feels right in your hand.','Shopping guide','/toys/berry.webp','A toy can look huge in a close-up. Before you pick a [physical squishy](/shop), check three details on the seller’s page.

## Compare the size

Look for the widest measurement and compare it with your palm. A small bun can fit in one hand. A jumbo strawberry may take two.

## Watch the rebound

If there is a video, watch what happens after the hand lets go. For a slow rise, look for a dent that stays visible as the toy fills out. For a quick bounce, look for a shape that comes back almost immediately.

## Check the exact option

Some listings include multiple colors or a blind box. Read the selected option and check the shipping cost before paying. The retailer handles payment, shipping and returns.',1796860800000,1,1796860800000,1796860800000);
